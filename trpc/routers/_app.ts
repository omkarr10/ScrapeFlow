import { workflowsRouter } from "@/modules/workflows/server/procedures";
import { createTRPCRouter } from "../init";
import { credentialsRouter } from "@/modules/credentials/server/procedures";
import { dashboardRouter } from "@/modules/dashboard/server/procedures";
import { templatesRouter } from "@/modules/templates/server/procedures";

export const appRouter = createTRPCRouter({
  workflows: workflowsRouter,
  credentials: credentialsRouter,
  dashboard: dashboardRouter,
  templates: templatesRouter,
});

export type AppRouter = typeof appRouter;
