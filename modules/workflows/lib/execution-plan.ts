import { Edge } from "@xyflow/react";
import {
  AppNode,
  AppNodeMissingInputs,
  FlowToExecutionValidationError,
  TaskType,
  WorkflowExecutionPlan,
  WorkflowExecutionPlanPhase,
} from "../types";
import { TaskRegistry } from "../tasks/registry";

type FlowToExecutionPlanType = {
  executionPlan?: WorkflowExecutionPlan;
  error?: {
    type: FlowToExecutionValidationError;
    invalidElements?: AppNodeMissingInputs[];
  };
};

export const FlowToExecutionPlan = (
  nodes: AppNode[],
  edges: Edge[],
): FlowToExecutionPlanType => {
  if (nodes.length === 0) {
    return {
      error: { type: FlowToExecutionValidationError.NO_ENTRY_POINT },
    };
  }

  const inputswithErrors: AppNodeMissingInputs[] = [];
  const planned = new Set<string>();
  const executionPlan: WorkflowExecutionPlan = [];

  // Find root nodes: nodes with no incoming edges (these are the starting points)
  const nodesWithIncomers = new Set(edges.map((e) => e.target));
  const rootNodes = nodes.filter((node) => !nodesWithIncomers.has(node.id));

  if (rootNodes.length === 0) {
    // All nodes have incomers – likely a cycle with no start
    return {
      error: { type: FlowToExecutionValidationError.NO_ENTRY_POINT },
    };
  }

  // Phase 1: All root nodes
  for (const root of rootNodes) {
    const invalidInputs = getInvalidInputs(root, edges, planned);
    if (invalidInputs.length > 0) {
      inputswithErrors.push({ nodeId: root.id, inputs: invalidInputs });
    }
    planned.add(root.id);
  }
  executionPlan.push({
    phase: 1,
    nodes: rootNodes,
  });

  // Subsequent phases: nodes whose all incomers are already planned
  for (
    let phase = 2;
    phase <= nodes.length && planned.size < nodes.length;
    phase++
  ) {
    const nextPhase: WorkflowExecutionPlanPhase = { phase, nodes: [] };
    for (const currentNode of nodes) {
      if (planned.has(currentNode.id)) {
        continue;
      }

      // Ensure ALL incomers (edge sources) are planned before this node.
      // This guarantees correct ordering even for nodes with only optional inputs.
      const incomers = getIncomers(currentNode, nodes, edges);
      if (!incomers.every((incomer) => planned.has(incomer.id))) {
        continue;
      }

      const invalidInputs = getInvalidInputs(currentNode, edges, planned);
      if (invalidInputs.length > 0) {
        inputswithErrors.push({
          nodeId: currentNode.id,
          inputs: invalidInputs,
        });
      }

      nextPhase.nodes.push(currentNode);
    }
    for (const node of nextPhase.nodes) {
      planned.add(node.id);
    }
    executionPlan.push(nextPhase);
  }

  if (inputswithErrors.length > 0) {
    return {
      error: {
        type: FlowToExecutionValidationError.INVALID_INPUTS,
        invalidElements: inputswithErrors,
      },
    };
  }

  return { executionPlan };
};

/**
 * Detect loop structures in the execution plan.
 * A loop structure consists of:
 * - A loop-start node (LOOP_START_ARRAY, LOOP_START_REPEAT, or LOOP_START_UNTIL_CONDITION)
 * - LOOP_END node: collects results from each iteration
 * - Loop body: all nodes between the loop start and LOOP_END
 */
export const detectLoopStructures = (
  nodes: AppNode[],
  edges: Edge[],
): Map<
  string,
  { startNodeId: string; endNodeId: string; bodyNodeIds: string[] }
> => {
  const loops = new Map<
    string,
    { startNodeId: string; endNodeId: string; bodyNodeIds: string[] }
  >();

  // Find all loop-start variant nodes
  const loopStartNodes = nodes.filter(
    (node) =>
      node.data.type === TaskType.LOOP_START_ARRAY ||
      node.data.type === TaskType.LOOP_START_REPEAT ||
      node.data.type === TaskType.LOOP_START_UNTIL_CONDITION,
  );

  for (const startNode of loopStartNodes) {
    // Find the corresponding LOOP_END by following the graph
    const endNode = findLoopEnd(startNode, nodes, edges);

    if (endNode) {
      // Find all nodes between start and end (the loop body)
      const bodyNodeIds = findLoopBodyNodes(startNode, endNode, nodes, edges);

      loops.set(startNode.id, {
        startNodeId: startNode.id,
        endNodeId: endNode.id,
        bodyNodeIds,
      });
    }
  }

  return loops;
};

/**
 * Find the LOOP_END node corresponding to a LOOP_START
 */
const findLoopEnd = (
  startNode: AppNode,
  nodes: AppNode[],
  edges: Edge[],
): AppNode | null => {
  const visited = new Set<string>();
  const queue: string[] = [startNode.id];

  while (queue.length > 0) {
    const currentId = queue.shift()!;
    if (visited.has(currentId)) continue;
    visited.add(currentId);

    const current = nodes.find((n) => n.id === currentId);
    if (!current) continue;

    // Found the loop end
    if (current.data.type === TaskType.LOOP_END && currentId !== startNode.id) {
      return current;
    }

    // Find outgoing edges
    const outgoingEdges = edges.filter((e) => e.source === currentId);
    for (const edge of outgoingEdges) {
      if (!visited.has(edge.target)) {
        queue.push(edge.target);
      }
    }
  }

  return null;
};

/**
 * Find all nodes that are part of the loop body (between start and end)
 */
const findLoopBodyNodes = (
  startNode: AppNode,
  endNode: AppNode,
  nodes: AppNode[],
  edges: Edge[],
): string[] => {
  const bodyNodes: string[] = [];
  const visited = new Set<string>();
  const queue: string[] = [startNode.id];

  while (queue.length > 0) {
    const currentId = queue.shift()!;
    if (visited.has(currentId)) continue;
    visited.add(currentId);

    // Don't include start node in body, but do include end node
    if (currentId !== startNode.id) {
      bodyNodes.push(currentId);
    }

    // Stop at end node - don't traverse past it
    if (currentId === endNode.id) continue;

    // Find outgoing edges
    const outgoingEdges = edges.filter((e) => e.source === currentId);
    for (const edge of outgoingEdges) {
      if (!visited.has(edge.target)) {
        queue.push(edge.target);
      }
    }
  }

  return bodyNodes;
};

const getInvalidInputs = (
  node: AppNode,
  edge: Edge[],
  planned: Set<string>,
) => {
  const invalidInputs = [];

  const inputs = TaskRegistry[node.data.type].inputs;

  for (const input of inputs) {
    const inputValue = node.data.inputs?.[input.name];
    const inputValueProvided = inputValue?.length > 0;
    if (inputValueProvided) {
      continue;
    }

    const incomingEdges = edge.filter((edge) => edge.target === node.id);
    const inputLinkedToOutput = incomingEdges.find(
      (edge) => edge.targetHandle === input.name,
    );

    const requiredInputProvidedByVisitedOutput =
      input.required &&
      inputLinkedToOutput &&
      planned.has(inputLinkedToOutput.source);

    if (requiredInputProvidedByVisitedOutput) {
      continue;
    } else if (!input.required) {
      // Optional inputs are never invalid - they can be empty or connected
      // If connected, the value will be provided at runtime when the source is executed
      continue;
    }

    invalidInputs.push(input.name);
  }
  return invalidInputs;
};

const getIncomers = (node: AppNode, nodes: AppNode[], edges: Edge[]) => {
  const incomersIds = new Set();
  edges.forEach((edge) => {
    if (edge.target === node.id) {
      incomersIds.add(edge.source);
    }
  });
  return nodes.filter((n) => incomersIds.has(n.id));
};
