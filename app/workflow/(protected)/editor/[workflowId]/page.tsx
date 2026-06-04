import WorkflowIdView, {
  WorkflowIdError,
  WorkflowIdLoading,
} from "@/modules/workflows/ui/views/workflow-id-view";
import { getQueryClient, trpc } from "@/trpc/server";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { ErrorBoundary } from "react-error-boundary";
import React, { Suspense } from "react";
import { FlowValidationContextProvider } from "@/modules/workflows/ui/components/flow-validation-context";
import { NodeMinimizeContextProvider } from "@/modules/workflows/ui/components/node-minimize-context";
import { WorkflowEditorProvider } from "@/modules/workflows/ui/components/workflow-editor-context";
import { ReactFlowProvider } from "@xyflow/react";
import { SidebarProvider } from "@/components/ui/sidebar";

interface Props {
  params: Promise<{ workflowId: string }>;
}

const WorkflowEditor = async ({ params }: Props) => {
  const workflowId = await params;

  const queryClient = getQueryClient();
  await queryClient.prefetchQuery(
    trpc.workflows.getOne.queryOptions({ id: workflowId.workflowId }),
  );

  return (
    <div className="flex flex-col h-full">
      <HydrationBoundary state={dehydrate(queryClient)}>
        {/* Providers wrap EVERYTHING */}
        <FlowValidationContextProvider>
          <NodeMinimizeContextProvider>
            <WorkflowEditorProvider>
              <ReactFlowProvider>
                <SidebarProvider>
                  <Suspense fallback={<WorkflowIdLoading />}>
                    <ErrorBoundary fallback={<WorkflowIdError />}>
                      <WorkflowIdView workflowId={workflowId.workflowId} />
                    </ErrorBoundary>
                  </Suspense>
                </SidebarProvider>
              </ReactFlowProvider>
            </WorkflowEditorProvider>
          </NodeMinimizeContextProvider>
        </FlowValidationContextProvider>
      </HydrationBoundary>
    </div>
  );
};

export default WorkflowEditor;
