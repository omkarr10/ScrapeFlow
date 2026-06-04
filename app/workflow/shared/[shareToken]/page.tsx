import { getQueryClient, trpc } from "@/trpc/server";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { ErrorBoundary } from "react-error-boundary";
import React, { Suspense } from "react";
import SharedWorkflowView, {
  SharedWorkflowError,
  SharedWorkflowLoading,
} from "@/modules/workflows/ui/views/shared-workflow-view";
import { SidebarProvider } from "@/components/ui/sidebar";

interface Props {
  params: Promise<{ shareToken: string }>;
}

const SharedWorkflowPage = async ({ params }: Props) => {
  const { shareToken } = await params;

  const queryClient = getQueryClient();
  await queryClient.prefetchQuery(
    trpc.workflows.getPublic.queryOptions({ shareToken }),
  );

  return (
    <SidebarProvider>
      <main className="flex flex-col h-screen w-screen bg-background">
        <HydrationBoundary state={dehydrate(queryClient)}>
          <Suspense fallback={<SharedWorkflowLoading />}>
            <ErrorBoundary fallback={<SharedWorkflowError />}>
              <SharedWorkflowView shareToken={shareToken} />
            </ErrorBoundary>
          </Suspense>
        </HydrationBoundary>
      </main>
    </SidebarProvider>
  );
};

export default SharedWorkflowPage;
