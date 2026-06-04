import {
  DashboardView,
  DashboardViewError,
  DashboardViewLoading,
} from "@/modules/dashboard/ui/views/dashboard-view";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { Suspense } from "react";
import { getQueryClient, trpc } from "@/trpc/server";
import { ErrorBoundary } from "react-error-boundary";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { WelcomeHero } from "@/modules/dashboard/ui/components/welcome-hero";

const HomePage = async () => {
  const queryClient = getQueryClient();
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  await Promise.all([
    queryClient.prefetchQuery(trpc.dashboard.getStats.queryOptions()),
    queryClient.prefetchQuery(
      trpc.dashboard.getExecutionChart.queryOptions({ days: 7 }),
    ),
    queryClient.prefetchQuery(
      trpc.dashboard.getRecentExecutions.queryOptions({ limit: 5 }),
    ),
    queryClient.prefetchQuery(
      trpc.dashboard.getWorkflowsOverview.queryOptions(),
    ),
    queryClient.prefetchQuery(trpc.templates.getMany.queryOptions()),
  ]);

  const userName = session?.user?.name || "there";

  return (
    <div className="flex flex-col h-full gap-6 min-w-0 overflow-hidden">
      <WelcomeHero userName={userName} />
      <div className="flex-1 min-w-0">
        <HydrationBoundary state={dehydrate(queryClient)}>
          <Suspense fallback={<DashboardViewLoading />}>
            <ErrorBoundary fallback={<DashboardViewError />}>
              <DashboardView />
            </ErrorBoundary>
          </Suspense>
        </HydrationBoundary>
      </div>
    </div>
  );
};

export default HomePage;
