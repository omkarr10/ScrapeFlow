import { z } from "zod";

export const workflowInsertSchema = z.object({
  name: z.string().min(1, { message: "Name is required" }),
  description: z.string().nullable().optional(),
});

export const workflowScheduleSchema = z.object({
  id: z.string().min(1, { message: "Id is required" }),
  cron: z.string().min(1, { message: "Cron expression is required" }),
});

export const workflowUpdateSchema = workflowInsertSchema.extend({
  id: z.string().min(1, { message: "Id is required" }),
  name: z.string().min(1, { message: "Name is required" }).optional(),
  description: z.string().nullable().optional(),
  definition: z
    .string()
    .min(1, { message: "Definition is required" })
    .optional(),
  cron: z.string().nullable().optional(),
  nextRunAt: z.coerce.date().nullable().optional(),
});

// Share workflow schemas
export const toggleShareSchema = z.object({
  workflowId: z.string().min(1, { message: "Workflow ID is required" }),
  isPublic: z.boolean(),
});

export const forkWorkflowSchema = z.object({
  shareToken: z.string().min(1, { message: "Share token is required" }),
});
