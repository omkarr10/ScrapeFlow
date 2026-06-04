import { AppNode, TaskType } from "@/modules/workflows/types";
import { Edge } from "@xyflow/react";
import { AIWorkflowStructure } from "./ai-workflow-generator";

/**
 * Converts AI-generated simple workflow structure into ReactFlow format
 * with proper IDs, positions, and edges
 */
export const convertAIWorkflowToReactFlow = (
  aiWorkflow: AIWorkflowStructure
): { nodes: AppNode[]; edges: Edge[] } => {
  const nodes: AppNode[] = [];
  const edges: Edge[] = [];
  const nodeIdMap = new Map<number, string>(); // Map array index to generated ID

  // First pass: Create nodes with IDs
  aiWorkflow.nodes.forEach((aiNode, index) => {
    const nodeId = crypto.randomUUID();
    nodeIdMap.set(index, nodeId);

    const node: AppNode = {
      id: nodeId,
      type: "ScrapeFlowNode",
      dragHandle: ".drag-handle",
      position: { x: 0, y: 0 }, // Will be calculated later
      data: {
        type: aiNode.type,
        inputs: aiNode.inputs || {},
      },
    };

    nodes.push(node);
  });

  // Generate edges with IDs
  aiWorkflow.connections.forEach((connection) => {
    const sourceId = nodeIdMap.get(connection.fromIndex);
    const targetId = nodeIdMap.get(connection.toIndex);

    if (!sourceId || !targetId) {
      console.error("Invalid connection indices", connection);
      return;
    }

    const edge: Edge = {
      id: `${sourceId}-${targetId}`,
      source: sourceId,
      target: targetId,
      sourceHandle: connection.fromOutput,
      targetHandle: connection.toInput,
      animated: true,
    };

    edges.push(edge);
  });

  // Apply hierarchical layout based on connections
  const positionedNodes = calculateHierarchicalLayout(
    nodes,
    edges,
    nodeIdMap,
    aiWorkflow
  );

  return { nodes: positionedNodes, edges };
};

/**
 * Calculate hierarchical layout based on workflow structure
 * Places nodes in layers from left to right based on dependencies
 */
const calculateHierarchicalLayout = (
  nodes: AppNode[],
  edges: Edge[],
  nodeIdMap: Map<number, string>,
  aiWorkflow: AIWorkflowStructure
): AppNode[] => {
  const NODE_WIDTH = 420;
  const NODE_HEIGHT = 180;
  const HORIZONTAL_SPACING = 180;
  const VERTICAL_SPACING = 100;

  // Build adjacency map for topological sort
  const incomingEdges = new Map<string, Set<string>>();
  const outgoingEdges = new Map<string, Set<string>>();

  nodes.forEach((node) => {
    incomingEdges.set(node.id, new Set());
    outgoingEdges.set(node.id, new Set());
  });

  edges.forEach((edge) => {
    incomingEdges.get(edge.target)?.add(edge.source);
    outgoingEdges.get(edge.source)?.add(edge.target);
  });

  // Calculate layer for each node (topological levels)
  const layers = new Map<string, number>();
  const processedNodes = new Set<string>();

  // Find root nodes (no incoming edges)
  const rootNodes = nodes.filter(
    (node) => incomingEdges.get(node.id)?.size === 0
  );

  // BFS to assign layers
  const queue: Array<{ id: string; layer: number }> = rootNodes.map((node) => ({
    id: node.id,
    layer: 0,
  }));

  while (queue.length > 0) {
    const { id, layer } = queue.shift()!;

    if (processedNodes.has(id)) continue;
    processedNodes.add(id);

    const currentLayer = layers.get(id) ?? 0;
    layers.set(id, Math.max(currentLayer, layer));

    // Add children to queue
    outgoingEdges.get(id)?.forEach((childId) => {
      queue.push({ id: childId, layer: layer + 1 });
    });
  }

  // Group nodes by layer
  const nodesByLayer = new Map<number, string[]>();
  layers.forEach((layer, nodeId) => {
    if (!nodesByLayer.has(layer)) {
      nodesByLayer.set(layer, []);
    }
    nodesByLayer.get(layer)!.push(nodeId);
  });

  // Position nodes layer by layer
  const positionedNodes = nodes.map((node) => {
    const layer = layers.get(node.id) ?? 0;
    const nodesInLayer = nodesByLayer.get(layer) ?? [];
    const indexInLayer = nodesInLayer.indexOf(node.id);

    // Calculate X based on layer (left to right)
    const x = 50 + layer * (NODE_WIDTH + HORIZONTAL_SPACING);

    // Calculate Y based on position in layer (centered vertically)
    const layerHeight = nodesInLayer.length * (NODE_HEIGHT + VERTICAL_SPACING);
    const startY = Math.max(50, (1000 - layerHeight) / 2); // Center vertically
    const y = startY + indexInLayer * (NODE_HEIGHT + VERTICAL_SPACING);

    return {
      ...node,
      position: { x, y },
    };
  });

  return positionedNodes;
};

/**
 * Auto-layout nodes in a better visual arrangement
 * This can be called after conversion for better positioning
 */
export const autoLayoutNodes = (nodes: AppNode[]): AppNode[] => {
  // Simple vertical flow layout
  return nodes.map((node, index) => ({
    ...node,
    position: {
      x: 100 + (index % 3) * 500,
      y: 100 + Math.floor(index / 3) * 250,
    },
  }));
};
