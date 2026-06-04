import { loadSearchParams } from "@/modules/workflows/params";
import WorkflowIdExecutionHistoryView, {
  WorkflowIdExecutionHistoryError,
  WorkflowIdExecutionHistoryLoading,
} from "@/modules/workflows/ui/views/workflow-id-execution-history-view";
import { getQueryClient, trpc } from "@/trpc/server";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { SearchParams } from "nuqs";
import React, { Suspense } from "react";
import { ErrorBoundary } from "react-error-boundary";

interface Props {
  params: Promise<{ workflowId: string }>;
  searchParams: Promise<SearchParams>;
}

const WorkflowExecutionPage = async ({ params, searchParams }: Props) => {
  const workflowParams = await params;
  const filters = await loadSearchParams(searchParams);

  const queryClient = getQueryClient();
  await queryClient.prefetchQuery(
    trpc.workflows.getExecutionHistory.queryOptions({
      workflowId: workflowParams.workflowId,
      ...filters,
    })
  );

  await queryClient.prefetchQuery(
    trpc.workflows.getOne.queryOptions({
      id: workflowParams.workflowId,
    })
  );
  return (
    <div className="flex flex-col h-full">
      <HydrationBoundary state={dehydrate(queryClient)}>
        <Suspense fallback={<WorkflowIdExecutionHistoryLoading />}>
          <ErrorBoundary fallback={<WorkflowIdExecutionHistoryError />}>
            <WorkflowIdExecutionHistoryView
              workflowId={workflowParams.workflowId}
            />
          </ErrorBoundary>
        </Suspense>
      </HydrationBoundary>
    </div>
  );
};

export default WorkflowExecutionPage;
