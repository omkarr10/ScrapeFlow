import { db } from "@/db";
import { and, count, desc, eq, getTableColumns } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { executionPhase, workflow, workflowExecution } from "@/db/schema";
import { nanoid } from "nanoid";
import {
  TaskType,
  WorkflowDefinition,
  WorkflowExecutionStatus,
  WorkflowStatus,
  ExecutionPhaseStatus,
  ExecutionTrigger,
} from "../../types";
import { FlowToExecutionPlan } from "../../lib/execution-plan";
import { TaskRegistry } from "../../tasks/registry";

export async function createWorkflow(
  input: { name: string; description?: string | null },
  userId: string,
) {
  const existing = await db
    .select()
    .from(workflow)
    .where(and(eq(workflow.userId, userId), eq(workflow.name, input.name)))
    .limit(1);

  if (existing.length > 0) {
    throw new TRPCError({
      code: "CONFLICT",
      message: "You already have a workflow with this name",
    });
  }

  const initialDefinition: WorkflowDefinition = {
    nodes: [],
    edges: [],
  };

  const [createdWorkflow] = await db
    .insert(workflow)
    .values({
      name: input.name,
      description: input.description,
      userId: userId,
      definition: JSON.stringify(initialDefinition),
      status: WorkflowStatus.DRAFT,
    })
    .returning();

  return createdWorkflow;
}

export async function updateWorkflow(
  input: { id: string; [key: string]: any },
  userId: string,
) {
  const [updatedWorkflow] = await db
    .update(workflow)
    .set(input)
    .where(and(eq(workflow.id, input.id), eq(workflow.userId, userId)))
    .returning();

  if (!updatedWorkflow) {
    throw new TRPCError({
      code: "NOT_FOUND",
      message: "Workflow not found",
    });
  }

  return updatedWorkflow;
}

export async function getOneWorkflow(id: string, userId: string) {
  const data = await db
    .select(getTableColumns(workflow))
    .from(workflow)
    .where(and(eq(workflow.id, id), eq(workflow.userId, userId)))
    .limit(1);

  if (!data.length) {
    throw new TRPCError({
      code: "NOT_FOUND",
      message: "Workflow not found",
    });
  }

  return data[0];
}

export async function getManyWorkflows(
  input: { page: number; pageSize: number },
  userId: string,
) {
  const { page, pageSize } = input;

  const data = await db
    .select(getTableColumns(workflow))
    .from(workflow)
    .where(eq(workflow.userId, userId))
    .orderBy(desc(workflow.createdAt), desc(workflow.id))
    .limit(pageSize)
    .offset((page - 1) * pageSize);

  const [total] = await db
    .select({ count: count() })
    .from(workflow)
    .where(eq(workflow.userId, userId));

  const totalPages = Math.ceil(total.count / pageSize);

  return {
    items: data,
    total: total.count,
    totalPages,
  };
}

export async function getExecutionHistory({
  workflowId,
  userId,
  page,
  pageSize,
}: {
  workflowId: string;
  userId: string;
  page: number;
  pageSize: number;
}) {
  const data = await db
    .select()
    .from(workflowExecution)
    .where(
      and(
        eq(workflowExecution.workflowId, workflowId),
        eq(workflowExecution.userId, userId),
      ),
    )
    .orderBy(desc(workflowExecution.createdAt))
    .limit(pageSize)
    .offset((page - 1) * pageSize);

  const [total] = await db
    .select({ count: count() })
    .from(workflowExecution)
    .where(
      and(
        eq(workflowExecution.workflowId, workflowId),
        eq(workflowExecution.userId, userId),
      ),
    );

  const totalPages = Math.ceil(total.count / pageSize);
  return {
    items: data,
    total: total.count,
    totalPages,
  };
}

export async function removeWorkflow(id: string, userId: string) {
  const [removedWorkflow] = await db
    .delete(workflow)
    .where(and(eq(workflow.id, id), eq(workflow.userId, userId)))
    .returning();

  if (!removedWorkflow) {
    throw new TRPCError({
      code: "NOT_FOUND",
      message: "Workflow not found",
    });
  }

  return removedWorkflow;
}

export async function removeWorkflowExecution(id: string, userId: string) {
  const [removedWorkflow] = await db
    .delete(workflowExecution)
    .where(and(eq(workflowExecution.id, id), eq(workflowExecution.userId, userId)))
    .returning();

  if (!removedWorkflow) {
    throw new TRPCError({
      code: "NOT_FOUND",
      message: "Workflow execution not found",
    });
  }

  return removedWorkflow;
}

export async function runWorkflow(
  input: { workflowId: string; flowDefinition?: string },
  userId: string,
) {
  if (!input.workflowId) {
    throw new TRPCError({
      code: "NOT_FOUND",
      message: "Workflow ID is required",
    });
  }

  const [workflowToRun] = await db
    .select()
    .from(workflow)
    .where(and(eq(workflow.id, input.workflowId), eq(workflow.userId, userId)))
    .limit(1);

  if (!workflowToRun) {
    throw new TRPCError({
      code: "NOT_FOUND",
      message: "Workflow not found",
    });
  }

  let executionPlan;
  let flowDefinition;

  // Check if workflow is published
  const isPublished = workflowToRun.status === WorkflowStatus.PUBLISHED;

  if (isPublished) {
    // Use stored execution plan and definition from published workflow
    if (!workflowToRun.executionPlan) {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: "Published workflow has no execution plan",
      });
    }

    executionPlan = JSON.parse(workflowToRun.executionPlan);
    flowDefinition = workflowToRun.definition;
  } else {
    // Generate execution plan for draft workflow
    if (!input.flowDefinition) {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: "Flow definition is required for draft workflows",
      });
    }

    const flow = JSON.parse(input.flowDefinition);
    const result = FlowToExecutionPlan(flow.nodes, flow.edges);

    if (result.error) {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: "Flow definition is not valid",
      });
    }

    if (!result.executionPlan) {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: "No execution plan generated",
      });
    }

    executionPlan = result.executionPlan;
    flowDefinition = input.flowDefinition;
  }

  // 1. Insert execution
  const [workflow_execution] = await db
    .insert(workflowExecution)
    .values({
      workflowId: workflowToRun.id,
      userId: userId,
      status: WorkflowExecutionStatus.PENDING,
      startedAt: new Date(),
      trigger: ExecutionTrigger.MANUAL,
      definition: flowDefinition,
    })
    .returning();

  // 2. Create phases
  const execution_phase = await db
    .insert(executionPhase)
    .values(
      executionPlan.flatMap((phase: any) =>
        phase.nodes.map((node: any) => ({
          workflowExecutionId: workflow_execution.id,
          userId: userId,
          status: ExecutionPhaseStatus.CREATED,
          number: phase.phase,
          node: JSON.stringify(node),
          name: TaskRegistry[node.data.type as TaskType].label,
        })),
      ),
    )
    .returning();

  return {
    ...workflow_execution,
    execution_phase,
  };
}

export async function publishWorkflow(
  input: { workflowId: string; flowDefinition?: string },
  userId: string,
) {
  if (!input.workflowId) {
    throw new TRPCError({
      code: "NOT_FOUND",
      message: "Workflow ID is required",
    });
  }

  const [workflowToPublish] = await db
    .select()
    .from(workflow)
    .where(and(eq(workflow.id, input.workflowId), eq(workflow.userId, userId)))
    .limit(1);

  if (!workflowToPublish) {
    throw new TRPCError({
      code: "NOT_FOUND",
      message: "Workflow not found",
    });
  }

  if (workflowToPublish.status !== WorkflowStatus.DRAFT) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Only draft workflows can be published",
    });
  }

  if (!input.flowDefinition) {
    throw new TRPCError({
      code: "NOT_FOUND",
      message: "Flow definition is not defined",
    });
  }

  const flow = JSON.parse(input.flowDefinition);
  const result = FlowToExecutionPlan(flow.nodes, flow.edges);

  if (result.error) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Flow definition is not valid",
    });
  }

  if (!result.executionPlan) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "No execution plan generated",
    });
  }

  const [workflow_execution_plan] = await db
    .update(workflow)
    .set({
      status: WorkflowStatus.PUBLISHED,
      definition: input.flowDefinition,
      updatedAt: new Date(),
      executionPlan: JSON.stringify(result.executionPlan),
    })
    .where(
      and(eq(workflow.id, workflowToPublish.id), eq(workflow.userId, userId)),
    )
    .returning();

  return workflow_execution_plan;
}

export const unpublishWorkflow = async (
  input: { workflowId: string },
  userId: string,
) => {
  const [workflowToUnpublish] = await db
    .select()
    .from(workflow)
    .where(and(eq(workflow.id, input.workflowId), eq(workflow.userId, userId)))
    .limit(1);

  if (!workflowToUnpublish) {
    throw new TRPCError({
      code: "NOT_FOUND",
      message: "Workflow not found",
    });
  }

  if (workflowToUnpublish.status !== WorkflowStatus.PUBLISHED) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Only published workflows can be unpublished",
    });
  }

  const [unpublishedWorkflow] = await db
    .update(workflow)
    .set({
      status: WorkflowStatus.DRAFT,
      executionPlan: null,
      updatedAt: new Date(),
    })
    .where(
      and(eq(workflow.id, workflowToUnpublish.id), eq(workflow.userId, userId)),
    )
    .returning();

  return unpublishedWorkflow;
};

export async function duplicateWorkflow(id: string, userId: string) {
  // Get the original workflow
  const [originalWorkflow] = await db
    .select()
    .from(workflow)
    .where(and(eq(workflow.id, id), eq(workflow.userId, userId)))
    .limit(1);

  if (!originalWorkflow) {
    throw new TRPCError({
      code: "NOT_FOUND",
      message: "Workflow not found",
    });
  }

  // Check if a workflow with the duplicate name already exists
  let duplicateName = `${originalWorkflow.name} - Copy`;
  let counter = 1;

  while (true) {
    const existing = await db
      .select()
      .from(workflow)
      .where(and(eq(workflow.userId, userId), eq(workflow.name, duplicateName)))
      .limit(1);

    if (existing.length === 0) break;

    duplicateName = `${originalWorkflow.name} - Copy (${counter})`;
    counter++;
  }

  // Create the duplicate workflow
  const [duplicatedWorkflow] = await db
    .insert(workflow)
    .values({
      name: duplicateName,
      description: originalWorkflow.description,
      userId: userId,
      definition: originalWorkflow.definition,
      status: WorkflowStatus.DRAFT, // Always create as draft
      // Don't copy: executionPlan, cron, lastRunAt, lastRunId, lastRunStatus, nextRunAt
    })
    .returning();

  return duplicatedWorkflow;
}

// ============ Share Workflow Functions ============

export async function toggleShareWorkflow(
  input: { workflowId: string; isPublic: boolean },
  userId: string,
) {
  const { workflowId, isPublic } = input;

  // Verify ownership
  const [existingWorkflow] = await db
    .select()
    .from(workflow)
    .where(and(eq(workflow.id, workflowId), eq(workflow.userId, userId)))
    .limit(1);

  if (!existingWorkflow) {
    throw new TRPCError({
      code: "NOT_FOUND",
      message: "Workflow not found",
    });
  }

  // Generate or clear share token
  const shareToken = isPublic ? nanoid(16) : null;

  const [updatedWorkflow] = await db
    .update(workflow)
    .set({
      isPublic,
      shareToken,
    })
    .where(and(eq(workflow.id, workflowId), eq(workflow.userId, userId)))
    .returning();

  return updatedWorkflow;
}

export async function getPublicWorkflow(shareToken: string) {
  const [publicWorkflow] = await db
    .select({
      id: workflow.id,
      name: workflow.name,
      description: workflow.description,
      definition: workflow.definition,
      isPublic: workflow.isPublic,
      shareToken: workflow.shareToken,
      createdAt: workflow.createdAt,
    })
    .from(workflow)
    .where(
      and(eq(workflow.shareToken, shareToken), eq(workflow.isPublic, true)),
    )
    .limit(1);

  if (!publicWorkflow) {
    throw new TRPCError({
      code: "NOT_FOUND",
      message: "Shared workflow not found or is no longer public",
    });
  }

  return publicWorkflow;
}

export async function forkWorkflow(shareToken: string, userId: string) {
  // Get the public workflow
  const [publicWorkflow] = await db
    .select()
    .from(workflow)
    .where(
      and(eq(workflow.shareToken, shareToken), eq(workflow.isPublic, true)),
    )
    .limit(1);

  if (!publicWorkflow) {
    throw new TRPCError({
      code: "NOT_FOUND",
      message: "Shared workflow not found or is no longer public",
    });
  }

  // Generate unique name for the fork
  let forkName = `${publicWorkflow.name} - Fork`;
  let counter = 1;

  while (true) {
    const existing = await db
      .select()
      .from(workflow)
      .where(and(eq(workflow.userId, userId), eq(workflow.name, forkName)))
      .limit(1);

    if (existing.length === 0) break;

    forkName = `${publicWorkflow.name} - Fork (${counter})`;
    counter++;
  }

  // Create the forked workflow
  const [forkedWorkflow] = await db
    .insert(workflow)
    .values({
      name: forkName,
      description: publicWorkflow.description,
      userId: userId,
      definition: publicWorkflow.definition,
      status: WorkflowStatus.DRAFT,
    })
    .returning();

  return forkedWorkflow;
}
