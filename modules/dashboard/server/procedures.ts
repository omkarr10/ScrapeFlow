import { db } from "@/db";
import { createTRPCRouter, protectedProcedure } from "@/trpc/init";
import {
  workflow,
  workflowExecution,
  executionPhase,
  credential,
} from "@/db/schema";
import { eq, and, count, desc, gte, sql } from "drizzle-orm";
import { z } from "zod";

export const dashboardRouter = createTRPCRouter({
  getStats: protectedProcedure.query(async ({ ctx }) => {
    const userId = ctx.auth.user.id;

    // Get total workflows count
    const [workflowsCount] = await db
      .select({ count: count() })
      .from(workflow)
      .where(eq(workflow.userId, userId));

    // Get published workflows count
    const [publishedCount] = await db
      .select({ count: count() })
      .from(workflow)
      .where(
        and(eq(workflow.userId, userId), eq(workflow.status, "published"))
      );

    // Get total executions count
    const [executionsCount] = await db
      .select({ count: count() })
      .from(workflowExecution)
      .where(eq(workflowExecution.userId, userId));

    // Get successful executions count
    const [successfulCount] = await db
      .select({ count: count() })
      .from(workflowExecution)
      .where(
        and(
          eq(workflowExecution.userId, userId),
          eq(workflowExecution.status, "COMPLETED")
        )
      );

    // Get failed executions count
    const [failedCount] = await db
      .select({ count: count() })
      .from(workflowExecution)
      .where(
        and(
          eq(workflowExecution.userId, userId),
          eq(workflowExecution.status, "FAILED")
        )
      );

    // Get credentials count
    const [credentialsCount] = await db
      .select({ count: count() })
      .from(credential)
      .where(eq(credential.userId, userId));

    // Calculate success rate
    const totalExecutions = executionsCount.count;
    const successRate =
      totalExecutions > 0
        ? Math.round((successfulCount.count / totalExecutions) * 100)
        : 0;

    return {
      totalWorkflows: workflowsCount.count,
      publishedWorkflows: publishedCount.count,
      draftWorkflows: workflowsCount.count - publishedCount.count,
      totalExecutions: executionsCount.count,
      successfulExecutions: successfulCount.count,
      failedExecutions: failedCount.count,
      successRate,
      totalCredentials: credentialsCount.count,
    };
  }),

  getExecutionChart: protectedProcedure
    .input(
      z.object({
        days: z.number().min(1).max(30).default(7),
      })
    )
    .query(async ({ ctx, input }) => {
      const userId = ctx.auth.user.id;
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - input.days);

      // Get executions grouped by date and status
      const executions = await db
        .select({
          date: sql<string>`DATE(${workflowExecution.createdAt})`.as("date"),
          status: workflowExecution.status,
          count: count(),
        })
        .from(workflowExecution)
        .where(
          and(
            eq(workflowExecution.userId, userId),
            gte(workflowExecution.createdAt, startDate)
          )
        )
        .groupBy(
          sql`DATE(${workflowExecution.createdAt})`,
          workflowExecution.status
        )
        .orderBy(sql`DATE(${workflowExecution.createdAt})`);

      // Transform data for chart
      const chartData: Record<
        string,
        { date: string; completed: number; failed: number; pending: number }
      > = {};

      // Initialize all dates in range
      for (let i = 0; i <= input.days; i++) {
        const date = new Date();
        date.setDate(date.getDate() - (input.days - i));
        const dateStr = date.toISOString().split("T")[0];
        chartData[dateStr] = {
          date: dateStr,
          completed: 0,
          failed: 0,
          pending: 0,
        };
      }

      // Fill in actual data
      for (const row of executions) {
        if (chartData[row.date]) {
          if (row.status === "COMPLETED") {
            chartData[row.date].completed = row.count;
          } else if (row.status === "FAILED") {
            chartData[row.date].failed = row.count;
          } else if (row.status === "PENDING" || row.status === "RUNNING") {
            chartData[row.date].pending += row.count;
          }
        }
      }

      return Object.values(chartData);
    }),

  getRecentExecutions: protectedProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(20).default(5),
      })
    )
    .query(async ({ ctx, input }) => {
      const userId = ctx.auth.user.id;

      const executions = await db
        .select({
          id: workflowExecution.id,
          workflowId: workflowExecution.workflowId,
          workflowName: workflow.name,
          status: workflowExecution.status,
          trigger: workflowExecution.trigger,
          createdAt: workflowExecution.createdAt,
          startedAt: workflowExecution.startedAt,
          completedAt: workflowExecution.completedAt,
        })
        .from(workflowExecution)
        .innerJoin(workflow, eq(workflowExecution.workflowId, workflow.id))
        .where(eq(workflowExecution.userId, userId))
        .orderBy(desc(workflowExecution.createdAt))
        .limit(input.limit);

      return executions;
    }),

  getWorkflowsOverview: protectedProcedure.query(async ({ ctx }) => {
    const userId = ctx.auth.user.id;

    const workflows = await db
      .select({
        id: workflow.id,
        name: workflow.name,
        status: workflow.status,
        lastRunAt: workflow.lastRunAt,
        lastRunStatus: workflow.lastRunStatus,
        createdAt: workflow.createdAt,
      })
      .from(workflow)
      .where(eq(workflow.userId, userId))
      .orderBy(desc(workflow.updatedAt))
      .limit(5);

    return workflows;
  }),
});
