import { db } from "@/db";
import { and, eq, lte } from "drizzle-orm";
import { executionPhase, workflow, workflowExecution } from "@/db/schema";
import {
  TaskType,
  WorkflowExecutionStatus,
  WorkflowStatus,
  ExecutionPhaseStatus,
  ExecutionTrigger,
} from "../../types";

import { executeWorkflow } from "./workflow-execution";
import { CronExpressionParser } from "cron-parser";
import { TaskRegistry } from "../../tasks/registry";

/**
 * Get all workflows that are due for scheduled execution
 */
export async function getDueWorkflows() {
  const now = new Date();

  const dueWorkflows = await db
    .select()
    .from(workflow)
    .where(
      and(
        eq(workflow.status, WorkflowStatus.PUBLISHED),
        lte(workflow.nextRunAt, now)
      )
    );

  return dueWorkflows;
}

export async function runScheduledWorkflow(
  workflowToRun: typeof workflow.$inferSelect
) {
  if (!workflowToRun.executionPlan) {
    console.error(`Workflow ${workflowToRun.id} has no execution plan`);
    return { success: false, error: "No execution plan" };
  }

  const executionPlan = JSON.parse(workflowToRun.executionPlan);

  // 1. Create execution record with SCHEDULED trigger
  const [workflow_execution] = await db
    .insert(workflowExecution)
    .values({
      workflowId: workflowToRun.id,
      userId: workflowToRun.userId,
      status: WorkflowExecutionStatus.PENDING,
      startedAt: new Date(),
      trigger: ExecutionTrigger.SCHEDULED,
      definition: workflowToRun.definition,
    })
    .returning();

  // 2. Create execution phases
  await db.insert(executionPhase).values(
    executionPlan.flatMap((phase: any) =>
      phase.nodes.map((node: any) => ({
        workflowExecutionId: workflow_execution.id,
        userId: workflowToRun.userId,
        status: ExecutionPhaseStatus.CREATED,
        number: phase.phase,
        node: JSON.stringify(node),
        name: TaskRegistry[node.data.type as TaskType].label,
      }))
    )
  );

  // 3. Execute the workflow
  const result = await executeWorkflow({
    executionId: workflow_execution.id,
    workflowId: workflowToRun.id,
    userId: workflowToRun.userId,
  });

  // 4. Calculate and update next run time
  if (workflowToRun.cron) {
    try {
      const cron = CronExpressionParser.parse(workflowToRun.cron);
      const nextRun = cron.next().toDate();

      await db
        .update(workflow)
        .set({ nextRunAt: nextRun })
        .where(eq(workflow.id, workflowToRun.id));
    } catch (error) {
      console.error(
        `Failed to parse cron for workflow ${workflowToRun.id}:`,
        error
      );
      // Clear nextRunAt if cron is invalid
      await db
        .update(workflow)
        .set({ nextRunAt: null })
        .where(eq(workflow.id, workflowToRun.id));
    }
  }

  return {
    success: result.success,
    executionId: workflow_execution.id,
    workflowId: workflowToRun.id,
    workflowName: workflowToRun.name,
    status: result.status,
  };
}

export async function processScheduledWorkflows() {
  const dueWorkflows = await getDueWorkflows();

  if (dueWorkflows.length === 0) {
    return { processed: 0, results: [] };
  }

  const results = [];

  for (const workflowToRun of dueWorkflows) {
    try {
      const result = await runScheduledWorkflow(workflowToRun);
      results.push(result);
    } catch (error) {
      console.error(
        `Failed to run scheduled workflow ${workflowToRun.id}:`,
        error
      );
      results.push({
        success: false,
        workflowId: workflowToRun.id,
        workflowName: workflowToRun.name,
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  return {
    processed: dueWorkflows.length,
    results,
  };
}
