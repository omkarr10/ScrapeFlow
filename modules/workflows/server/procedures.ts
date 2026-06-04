import { db } from "@/db";
import { z } from "zod";
import {
  createTRPCRouter,
  protectedProcedure,
  baseProcedure,
} from "@/trpc/init";
import {
  workflowInsertSchema,
  workflowUpdateSchema,
  toggleShareSchema,
  forkWorkflowSchema,
} from "../schema";
import {
  createWorkflow,
  updateWorkflow,
  getOneWorkflow,
  getManyWorkflows,
  removeWorkflow,
  runWorkflow,
  getExecutionHistory,
  publishWorkflow,
  unpublishWorkflow,
  duplicateWorkflow,
  toggleShareWorkflow,
  getPublicWorkflow,
  forkWorkflow,
  removeWorkflowExecution,
} from "./services/workflow-queries";
import {
  getExecutionWithPhases,
  executeWorkflow,
} from "./services/workflow-execution";
import { generateWorkflowWithAI } from "./services/ai-workflow-generation";
import {
  DEFAULT_PAGE,
  DEFAULT_PAGE_SIZE,
  MAX_PAGE_SIZE,
  MIN_PAGE_SIZE,
} from "@/constants";

export const workflowsRouter = createTRPCRouter({
  create: protectedProcedure
    .input(workflowInsertSchema)
    .mutation(({ input, ctx }) => createWorkflow(input, ctx.auth.user.id)),

  update: protectedProcedure
    .input(workflowUpdateSchema)
    .mutation(({ input, ctx }) => updateWorkflow(input, ctx.auth.user.id)),

  getOne: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(({ input, ctx }) => getOneWorkflow(input.id, ctx.auth.user.id)),

  getMany: protectedProcedure
    .input(
      z.object({
        page: z.number().default(DEFAULT_PAGE),
        pageSize: z
          .number()
          .min(MIN_PAGE_SIZE)
          .max(MAX_PAGE_SIZE)
          .default(DEFAULT_PAGE_SIZE),
      }),
    )
    .query(({ input, ctx }) => getManyWorkflows(input, ctx.auth.user.id)),

  getExecutionHistory: protectedProcedure
    .input(
      z.object({
        workflowId: z.string(),
        page: z.number().default(DEFAULT_PAGE),
        pageSize: z
          .number()
          .min(MIN_PAGE_SIZE)
          .max(MAX_PAGE_SIZE)
          .default(DEFAULT_PAGE_SIZE),
      }),
    )
    .query(async ({ input, ctx }) =>
      getExecutionHistory({
        workflowId: input.workflowId,
        userId: ctx.auth.user.id,
        page: input.page,
        pageSize: input.pageSize,
      }),
    ),

  remove: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(({ input, ctx }) => removeWorkflow(input.id, ctx.auth.user.id)),

  removeExecution: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(({ input, ctx }) =>
      removeWorkflowExecution(input.id, ctx.auth.user.id),
    ),

  run: protectedProcedure
    .input(
      z.object({
        workflowId: z.string(),
        flowDefinition: z.string().optional(),
      }),
    )
    .mutation(({ input, ctx }) => runWorkflow(input, ctx.auth.user.id)),

  publish: protectedProcedure
    .input(
      z.object({
        workflowId: z.string(),
        flowDefinition: z.string().optional(),
      }),
    )
    .mutation(({ input, ctx }) => publishWorkflow(input, ctx.auth.user.id)),

  unpublish: protectedProcedure
    .input(
      z.object({
        workflowId: z.string(),
      }),
    )
    .mutation(({ input, ctx }) => unpublishWorkflow(input, ctx.auth.user.id)),

  getExecution: protectedProcedure
    .input(z.object({ executionId: z.string(), workflowId: z.string() }))
    .query(({ input, ctx }) =>
      getExecutionWithPhases({
        executionId: input.executionId,
        workflowId: input.workflowId,
        userId: ctx.auth.user.id,
      }),
    ),

  executeWorkflow: protectedProcedure
    .input(
      z.object({
        executionId: z.string(),
        workflowId: z.string(),
      }),
    )
    .mutation(({ input, ctx }) =>
      executeWorkflow({
        executionId: input.executionId,
        workflowId: input.workflowId,
        userId: ctx.auth.user.id,
      }),
    ),

  duplicate: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(({ input, ctx }) =>
      duplicateWorkflow(input.id, ctx.auth.user.id),
    ),

  generateWithAI: protectedProcedure
    .input(
      z.object({
        userPrompt: z
          .string()
          .min(1, "Please describe what you want to automate"),
        credentialId: z.string().min(1, "Please select AI credentials"),
        mode: z.enum(["replace", "modify"]).default("replace"),
        existingWorkflow: z
          .object({
            nodes: z.array(
              z.object({
                index: z.number(),
                type: z.string(),
                label: z.string(),
                inputs: z.record(z.string(), z.string()),
              }),
            ),
            connections: z.array(
              z.object({
                from: z.object({ index: z.number(), output: z.string() }),
                to: z.object({ index: z.number(), input: z.string() }),
              }),
            ),
          })
          .optional(),
      }),
    )
    .mutation(({ input, ctx }) => {
      // Transform the workflow context to match the expected type
      const existingWorkflow = input.existingWorkflow
        ? {
            nodes: input.existingWorkflow.nodes.map((n) => ({
              ...n,
              inputs: n.inputs as Record<string, string>,
            })),
            connections: input.existingWorkflow.connections,
          }
        : undefined;

      return generateWorkflowWithAI({
        userPrompt: input.userPrompt,
        credentialId: input.credentialId,
        userId: ctx.auth.user.id,
        mode: input.mode,
        existingWorkflow,
      });
    }),

  // ============ Share Workflow Procedures ============

  toggleShare: protectedProcedure
    .input(toggleShareSchema)
    .mutation(({ input, ctx }) => toggleShareWorkflow(input, ctx.auth.user.id)),

  getPublic: baseProcedure
    .input(z.object({ shareToken: z.string() }))
    .query(({ input }) => getPublicWorkflow(input.shareToken)),

  fork: protectedProcedure
    .input(forkWorkflowSchema)
    .mutation(({ input, ctx }) =>
      forkWorkflow(input.shareToken, ctx.auth.user.id),
    ),
});
