import { db } from "@/db";
import { and, asc, eq, inArray } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import {
  executionLog,
  executionPhase,
  workflow,
  workflowExecution,
} from "@/db/schema";
import {
  WorkflowExecutionStatus,
  ExecutionPhaseStatus,
  AppNode,
  Environment,
  ExecutionEnvironment,
  TaskTypesParams,
  LogCollector,
  Log,
  LogLevel,
  LogFunction,
  LogLevels,
  TaskType,
} from "../../types";
import { Browser, Page } from "puppeteer";
import { revalidatePath } from "next/cache";
import { ExecutorRegistry } from "../../executor/registry";

import { Edge } from "@xyflow/react";
import { TaskRegistry } from "../../tasks/registry";
import { detectLoopStructures } from "../../lib/execution-plan";

/** Returns true if the given TaskType is any loop start variant */
function isLoopStartType(type: TaskType): boolean {
  return (
    type === TaskType.LOOP_START_ARRAY ||
    type === TaskType.LOOP_START_REPEAT ||
    type === TaskType.LOOP_START_UNTIL_CONDITION
  );
}

// Loop state stored in environment
interface LoopState {
  loopStartNodeId: string;
  loopEndNodeId: string;
  sourceArray: any[];
  currentIndex: number;
  accumulatedResults: any[];
  bodyNodeIds: string[];
}

export async function executeWorkflow({
  executionId,
  workflowId,
  userId,
  nextRunAt,
}: {
  executionId: string;
  workflowId: string;
  userId: string;
  nextRunAt?: Date;
}) {
  const executionData = await getExecutionWithPhases({
    executionId,
    workflowId,
    userId,
  });

  if (!executionData) {
    throw new TRPCError({
      code: "NOT_FOUND",
      message: "Workflow execution not found",
    });
  }

  const definition = JSON.parse(executionData.definition ?? "{}");
  const edges = definition.edges as Edge[];
  const nodes = definition.nodes as AppNode[];

  const environment: Environment = { phases: {} };

  await initializeWorkflowExecution(executionId, workflowId, userId, nextRunAt);
  await initializePhaseStatuses(executionId, userId);

  // Detect loop structures in the workflow
  const loopStructures = detectLoopStructures(nodes, edges);

  // Track active loop states
  const activeLoops: Map<string, LoopState> = new Map();

  // Track which loop body phases we've seen (to handle iteration)
  const loopPhaseIterations: Map<string, number> = new Map();

  let executionFailed = false;

  // 2. Execute phases sequentially with branching and loop support
  let phaseIndex = 0;
  while (phaseIndex < executionData.phases.length) {
    const phase = executionData.phases[phaseIndex];
    const node = JSON.parse(phase.node) as AppNode;

    // Check if this phase should be skipped due to branching
    // Loop structural nodes (LOOP_END, loop starts) are NEVER skipped —
    // they must always execute for the loop machinery to work correctly.
    const isLoopStructural =
      node.data.type === TaskType.LOOP_END || isLoopStartType(node.data.type);
    const shouldSkip =
      !isLoopStructural &&
      shouldSkipPhaseForBranching(node, edges, environment);

    if (shouldSkip) {
      // Mark phase as skipped in the database
      await db
        .update(executionPhase)
        .set({
          status: ExecutionPhaseStatus.SKIPPED,
          startedAt: new Date(),
          completedAt: new Date(),
        })
        .where(eq(executionPhase.id, phase.id));

      // Mark this phase as skipped so downstream nodes know to skip too.
      // Also forward data through: for each input that has a matching output
      // name, propagate the upstream value so downstream nodes still receive
      // data even though this node didn't execute.
      const taskDef = TaskRegistry[node.data.type];
      const passThrough: Record<string, string> = { __SKIPPED__: "true" };

      if (taskDef) {
        const outputNames = new Set(
          (taskDef.outputs ?? []).map((o: { name: string }) => o.name),
        );
        for (const input of taskDef.inputs) {
          if (!outputNames.has(input.name)) continue;
          // Find connected edge for this input
          const connectedEdge = edges.find(
            (e) => e.target === node.id && e.targetHandle === input.name,
          );
          if (!connectedEdge) continue;
          const upstreamValue =
            environment.phases[connectedEdge.source]?.outputs[
              connectedEdge.sourceHandle!
            ];
          if (upstreamValue !== undefined) {
            passThrough[input.name] = upstreamValue;
          }
        }
      }

      environment.phases[node.id] = {
        inputs: {},
        outputs: passThrough,
      };

      phaseIndex++;
      continue;
    }

    // Handle LOOP_START variants - initialize loop state
    if (isLoopStartType(node.data.type)) {
      const loopInfo = loopStructures.get(node.id);

      if (loopInfo && !activeLoops.has(node.id)) {
        // First encounter with this loop - execute to get source array
        const phaseExecutionResult = await executeWorkflowPhase(
          phase,
          environment,
          edges,
        );

        if (!phaseExecutionResult.success) {
          executionFailed = true;
          break;
        }

        // Get the source array from outputs
        const sourceArrayJson =
          environment.phases[node.id]?.outputs["__LOOP_SOURCE_ARRAY__"];
        if (sourceArrayJson) {
          const sourceArray = JSON.parse(sourceArrayJson);

          // Initialize loop state
          activeLoops.set(node.id, {
            loopStartNodeId: node.id,
            loopEndNodeId: loopInfo.endNodeId,
            sourceArray,
            currentIndex: 0,
            accumulatedResults: [],
            bodyNodeIds: loopInfo.bodyNodeIds,
          });
        }

        phaseIndex++;
        continue;
      } else if (activeLoops.has(node.id)) {
        // We're coming back for another iteration
        const loopState = activeLoops.get(node.id)!;
        loopState.currentIndex++;

        if (loopState.currentIndex >= loopState.sourceArray.length) {
          // Loop complete - remove from active loops
          activeLoops.delete(node.id);
          phaseIndex++;
          continue;
        }

        // Set up inputs for next iteration
        const currentItem = loopState.sourceArray[loopState.currentIndex];
        const itemStr =
          typeof currentItem === "object"
            ? JSON.stringify(currentItem)
            : String(currentItem);

        // Update environment with current iteration data
        environment.phases[node.id] = {
          inputs: environment.phases[node.id]?.inputs || {},
          outputs: {
            Data: itemStr,
            "Current Index": String(loopState.currentIndex),
          },
        };

        phaseIndex++;
        continue;
      }
    }

    // Handle LOOP_END - collect result and potentially loop back
    if (node.data.type === TaskType.LOOP_END) {
      // Find which loop this belongs to
      let parentLoop: LoopState | undefined;
      let parentLoopId: string | undefined;

      for (const [loopId, loopState] of activeLoops) {
        if (loopState.loopEndNodeId === node.id) {
          parentLoop = loopState;
          parentLoopId = loopId;
          break;
        }
      }

      if (parentLoop && parentLoopId) {
        // Prepare accumulated state to inject into LOOP_END executor
        const preserveInputs: Record<string, string> = {
          __LOOP_ACCUMULATED__: JSON.stringify(parentLoop.accumulatedResults),
          __LOOP_SUCCESS_COUNT__: String(parentLoop.accumulatedResults.length),
        };

        // Check if a CONTINUE signal was set by a body node — pass it to LoopEnd
        const continueSignalSet = parentLoop.bodyNodeIds.some(
          (bodyId) =>
            environment.phases[bodyId]?.outputs["__FLOW_CONTINUE__"] === "true",
        );
        if (continueSignalSet) {
          preserveInputs["__FLOW_CONTINUE__"] = "true";
        }

        // Execute this phase to collect the result
        const phaseExecutionResult = await executeWorkflowPhase(
          phase,
          environment,
          edges,
          preserveInputs,
        );

        if (!phaseExecutionResult.success) {
          executionFailed = true;
          break;
        }

        // Get the accumulated results
        const accumulatedJson =
          environment.phases[node.id]?.outputs["__LOOP_ACCUMULATED__"];
        if (accumulatedJson) {
          parentLoop.accumulatedResults = JSON.parse(accumulatedJson);
        }

        // Check for BREAK/RETURN signals from body nodes
        const breakSignal = parentLoop.bodyNodeIds.some(
          (bodyId) =>
            environment.phases[bodyId]?.outputs["__FLOW_BREAK__"] === "true",
        );
        const returnSignal = parentLoop.bodyNodeIds.some(
          (bodyId) =>
            environment.phases[bodyId]?.outputs["__FLOW_RETURN__"] === "true",
        );

        if (breakSignal || returnSignal) {
          // Exit loop — finalize outputs
          environment.phases[node.id].outputs["Data"] = JSON.stringify(
            parentLoop.accumulatedResults,
            null,
            2,
          );
          activeLoops.delete(parentLoopId);
          phaseIndex++;
          continue;
        }

        // Check if more iterations needed
        if (parentLoop.currentIndex < parentLoop.sourceArray.length - 1) {
          // Jump back to loop start
          const loopStartIndex = executionData.phases.findIndex(
            (p) => JSON.parse(p.node).id === parentLoopId,
          );

          if (loopStartIndex !== -1) {
            // Reset phase outputs for body nodes so they can re-execute
            for (const bodyNodeId of parentLoop.bodyNodeIds) {
              if (bodyNodeId !== node.id) {
                // Clear outputs but keep browser instance
                const existingOutputs =
                  environment.phases[bodyNodeId]?.outputs || {};
                environment.phases[bodyNodeId] = {
                  inputs: {},
                  outputs: {},
                };
              }
            }

            phaseIndex = loopStartIndex;
            continue;
          }
        } else {
          // Loop complete - finalize outputs
          environment.phases[node.id].outputs["Data"] = JSON.stringify(
            parentLoop.accumulatedResults,
            null,
            2,
          );

          activeLoops.delete(parentLoopId);
        }

        phaseIndex++;
        continue;
      }
    }

    // Check if this node is inside an active loop
    let isInActiveLoop = false;
    for (const [_, loopState] of activeLoops) {
      if (loopState.bodyNodeIds.includes(node.id)) {
        isInActiveLoop = true;
        break;
      }
    }

    // Normal phase execution
    const phaseExecutionResult = await executeWorkflowPhase(
      phase,
      environment,
      edges,
    );

    if (!phaseExecutionResult.success) {
      executionFailed = true;
      break;
    }

    // Check for __FLOW_STOP__ signal — halt entire workflow
    if (environment.phases[node.id]?.outputs["__FLOW_STOP__"] === "true") {
      executionFailed = true;
      break;
    }

    // Check for __FLOW_BREAK__ signal — exit loop, jump past LOOP_END
    if (environment.phases[node.id]?.outputs["__FLOW_BREAK__"] === "true") {
      for (const [loopId, loopState] of activeLoops) {
        if (loopState.bodyNodeIds.includes(node.id)) {
          const loopEndIndex = executionData.phases.findIndex(
            (p) => JSON.parse(p.node).id === loopState.loopEndNodeId,
          );
          if (loopEndIndex !== -1) {
            environment.phases[loopState.loopEndNodeId] = {
              inputs: {},
              outputs: {
                Data: JSON.stringify(loopState.accumulatedResults, null, 2),
              },
            };
            activeLoops.delete(loopId);
            phaseIndex = loopEndIndex + 1;
            break;
          }
        }
      }
      continue;
    }

    // Check for __FLOW_CONTINUE__ signal — skip to LOOP_END
    let jumped = false;
    if (environment.phases[node.id]?.outputs["__FLOW_CONTINUE__"] === "true") {
      // Find the parent loop for this node
      for (const [_, loopState] of activeLoops) {
        if (loopState.bodyNodeIds.includes(node.id)) {
          // Jump directly to the LOOP_END phase
          const loopEndIndex = executionData.phases.findIndex(
            (p) => JSON.parse(p.node).id === loopState.loopEndNodeId,
          );
          if (loopEndIndex !== -1) {
            phaseIndex = loopEndIndex;
            jumped = true;
            break;
          }
        }
      }
    }

    if (!jumped) {
      phaseIndex++;
    }
  }

  // 3. Finalize execution
  await finalizeWorkflowExecution(
    executionId,
    workflowId,
    userId,
    executionFailed,
  );

  await cleanupEnvironment(environment);

  revalidatePath("/workflow/runs");
  return {
    success: !executionFailed,
    executionId: executionId,
    status: executionFailed ? "FAILED" : "COMPLETED",
  };
}

export async function getExecutionWithPhases({
  executionId,
  workflowId,
  userId,
}: {
  executionId: string;
  workflowId: string;
  userId: string;
}) {
  const executions = await db
    .select()
    .from(workflowExecution)
    .where(
      and(
        eq(workflowExecution.id, executionId),
        eq(workflowExecution.workflowId, workflowId),
        eq(workflowExecution.userId, userId),
      ),
    )
    .limit(1);

  if (!executions.length) {
    throw new TRPCError({
      code: "NOT_FOUND",
      message: "Workflow execution not found",
    });
  }

  const execution = executions[0];

  const phases = await db
    .select()
    .from(executionPhase)
    .where(eq(executionPhase.workflowExecutionId, execution.id))
    .orderBy(asc(executionPhase.number));

  // Fetch logs for all phases
  const phaseIds = phases.map((p) => p.id);
  const logs =
    phaseIds.length > 0
      ? await db
          .select()
          .from(executionLog)
          .where(
            phaseIds.length === 1
              ? eq(executionLog.executionPhaseId, phaseIds[0])
              : inArray(executionLog.executionPhaseId, phaseIds),
          )
          .orderBy(asc(executionLog.timestamp))
      : [];

  // Attach logs to their respective phases
  const phasesWithLogs = phases.map((phase) => ({
    ...phase,
    logs: logs.filter((log) => log.executionPhaseId === phase.id),
  }));

  return {
    ...execution,
    phases: phasesWithLogs,
  };
}



// Helper functions
async function initializeWorkflowExecution(
  executionId: string,
  workflowId: string,
  userId: string,
  nextRunAt?: Date,
) {
  const [updatedExecution] = await db
    .update(workflowExecution)
    .set({
      status: WorkflowExecutionStatus.RUNNING,
      startedAt: new Date(),
    })
    .where(
      and(
        eq(workflowExecution.id, executionId),
        eq(workflowExecution.userId, userId),
      ),
    )
    .returning();

  if (!updatedExecution) {
    throw new TRPCError({
      code: "NOT_FOUND",
      message: "Workflow execution not found",
    });
  }

  await db
    .update(workflow)
    .set({
      lastRunAt: new Date(),
      lastRunStatus: WorkflowExecutionStatus.RUNNING,
      lastRunId: executionId,
      nextRunAt: nextRunAt || null,
    })
    .where(and(eq(workflow.id, workflowId), eq(workflow.userId, userId)));

  return updatedExecution;
}

async function initializePhaseStatuses(executionId: string, userId: string) {
  await db
    .update(executionPhase)
    .set({
      status: ExecutionPhaseStatus.PENDING,
    })
    .where(
      and(
        eq(executionPhase.workflowExecutionId, executionId),
        eq(executionPhase.userId, userId),
      ),
    );
}

async function finalizeWorkflowExecution(
  executionId: string,
  workflowId: string,
  userId: string,
  executionFailed: boolean,
) {
  const finalStatus = executionFailed
    ? WorkflowExecutionStatus.FAILED
    : WorkflowExecutionStatus.COMPLETED;

  try {
    await db
      .update(workflowExecution)
      .set({
        status: finalStatus,
        completedAt: new Date(),
      })
      .where(eq(workflowExecution.id, executionId));

    await db
      .update(workflow)
      .set({
        lastRunId: executionId,
        lastRunStatus: finalStatus,
      })
      .where(and(eq(workflow.id, workflowId), eq(workflow.userId, userId)));
  } catch (error) {
    console.error("Error finalizing workflow execution:", error);
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Failed to finalize workflow execution",
    });
  }
}

async function executeWorkflowPhase(
  phase: typeof executionPhase.$inferSelect,
  environment: Environment,
  edges: Edge[],
  preserveInputs?: Record<string, string>,
) {
  const logCollector = createLogCollector();

  const node = JSON.parse(phase.node) as AppNode;
  setupEnvironmentForPhase(node, environment, edges);

  // Inject preserved inputs (used for loop state like __LOOP_ACCUMULATED__)
  if (preserveInputs) {
    for (const [key, value] of Object.entries(preserveInputs)) {
      environment.phases[node.id].inputs[key] = value;
    }
  }

  await db
    .update(executionPhase)
    .set({
      status: ExecutionPhaseStatus.RUNNING,
      startedAt: new Date(),
      inputs: JSON.stringify(environment.phases[node.id]?.inputs || {}),
    })
    .where(eq(executionPhase.id, phase.id));

  const success = await executePhase(phase, node, environment, logCollector);

  const outputs = environment.phases[node.id]?.outputs || {};
  await finalizePhaseExecution(phase.id, success, outputs, logCollector);

  return { success };
}

async function finalizePhaseExecution(
  phaseId: string,
  success: boolean,
  outputs: any,
  logCollector: LogCollector,
) {
  const finalStatus = success
    ? ExecutionPhaseStatus.COMPLETED
    : ExecutionPhaseStatus.FAILED;

  await db
    .update(executionPhase)
    .set({
      status: finalStatus,
      completedAt: new Date(),
      outputs: success ? JSON.stringify(outputs) : null,
    })
    .where(eq(executionPhase.id, phaseId));

  const logs = logCollector.getAll();
  if (logs.length > 0) {
    await db.insert(executionLog).values(
      logs.map((log) => ({
        executionPhaseId: phaseId,
        logLevel: log.level,
        message: log.message,
        timestamp: log.timestamp,
      })),
    );
  }
}

async function executePhase(
  phase: typeof executionPhase.$inferSelect,
  node: AppNode,
  environment: Environment,
  logCollector: LogCollector,
): Promise<boolean> {
  const runFn = ExecutorRegistry[node.data.type];
  if (!runFn) {
    logCollector.error(`No executor found for task type ${node.data.type}`);
    return false;
  }

  const ExecutionEnvironment: ExecutionEnvironment<any> =
    createExecutionEnvironment(node, environment, logCollector);

  // await new Promise((resolve) => setTimeout(resolve, 5000));

  return await runFn(ExecutionEnvironment);
}

function setupEnvironmentForPhase(
  node: AppNode,
  environment: Environment,
  edges: Edge[],
) {
  environment.phases[node.id] = {
    inputs: {},
    outputs: {},
  };

  const inputs = TaskRegistry[node.data.type].inputs;

  for (const input of inputs) {
    if (input.type === TaskTypesParams.BROWSER_INSTANCE) continue;

    // First, check if there's a direct input value from the node data
    if (node.data.inputs && input.name in node.data.inputs) {
      const inputValue = node.data.inputs[input.name];
      if (inputValue) {
        environment.phases[node.id].inputs[input.name] = inputValue;
        continue;
      }
    }

    // Check for connected edges (for hideInput: true inputs or empty direct inputs)
    const connectedEdge = edges.find(
      (edge) => edge.target === node.id && edge.targetHandle === input.name,
    );

    if (!connectedEdge) continue;

    const outputValue =
      environment.phases[connectedEdge.source]?.outputs[
        connectedEdge.sourceHandle!
      ];

    environment.phases[node.id].inputs[input.name] = outputValue;
  }
}

/**
 * Determine whether a phase should be skipped.
 *
 * A node is skipped when ALL incoming edges come from skipped/inactive branches.
 * This means:
 *   • IF_CONDITION's losing-branch children are skipped (only one incoming edge, and
 *     its sourceHandle's branch marker is "skipped").
 *   • Merge-point nodes (connected to BOTH True and False) still execute because at
 *     least one incoming branch is active.
 */
function shouldSkipPhaseForBranching(
  node: AppNode,
  edges: Edge[],
  environment: Environment,
): boolean {
  const incomingEdges = edges.filter((edge) => edge.target === node.id);

  // No incoming edges → never skip (entry point or standalone)
  if (incomingEdges.length === 0) {
    return false;
  }

  // A node is skipped only when EVERY incoming edge leads from an inactive source.
  // An incoming edge is "inactive" if:
  //   1. The source node was fully skipped (__SKIPPED__ output), OR
  //   2. The source is an IF_CONDITION and the edge's sourceHandle branch was
  //      marked "skipped" via __BRANCH_TRUE__ / __BRANCH_FALSE__.
  const allInactive = incomingEdges.every((edge) => {
    const sourceOutputs = environment.phases[edge.source]?.outputs;
    if (!sourceOutputs) return false;

    // Case 1: source was entirely skipped
    if (sourceOutputs["__SKIPPED__"] === "true") {
      return true;
    }

    // Case 2: source is an IF_CONDITION — check per-handle branch marker
    const handle = edge.sourceHandle; // "True" or "False"
    if (handle === "True" && sourceOutputs["__BRANCH_TRUE__"] === "skipped") {
      return true;
    }
    if (handle === "False" && sourceOutputs["__BRANCH_FALSE__"] === "skipped") {
      return true;
    }

    return false;
  });

  return allInactive;
}

function createExecutionEnvironment(
  node: AppNode,
  environment: Environment,
  logCollector: LogCollector,
): ExecutionEnvironment<any> {
  return {
    getInput: (name: string) => environment.phases[node.id]?.inputs[name],
    setOutput: (name: string, value: string) => {
      environment.phases[node.id]!.outputs[name] = value;
    },
    getBrowser: () => environment.browser,
    setBrowser: (browser: Browser) => (environment.browser = browser),
    getPage: () => environment.page,
    setPage: (page: Page) => (environment.page = page),
    getNodeData: () => node.data,

    log: logCollector,
  };
}

async function cleanupEnvironment(environment: Environment) {
  if (environment.page) {
    try {
      await environment.page.close();
    } catch (error) {
      console.error("Error closing page:", error);
    }
  }

  if (environment.browser) {
    try {
      await environment.browser.close();
    } catch (error) {
      console.error("Error closing browser:", error);
    }
  }
}

export function createLogCollector(): LogCollector {
  const logs: Log[] = [];
  const getAll = () => logs;

  const logFunction = {} as Record<LogLevel, LogFunction>;
  LogLevels.forEach((level) => {
    logFunction[level] = (message: string) => {
      logs.push({
        timestamp: new Date(),
        level,
        message,
      });
    };
  });

  return {
    getAll,
    ...logFunction,
  };
}
