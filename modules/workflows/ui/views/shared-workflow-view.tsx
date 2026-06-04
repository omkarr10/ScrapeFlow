"use client";

import ErrorState from "@/components/error-state";
import LoadingState from "@/components/loading-state";
import { Button } from "@/components/ui/button";
import { useTRPC } from "@/trpc/client";
import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import React, { useMemo } from "react";
import { toast } from "sonner";
import { Home } from "lucide-react";
import Link from "next/link";
import { ReactFlowProvider } from "@xyflow/react";

import { authClient } from "@/lib/auth-client";
import SharedWorkflowCanvas from "../components/shared-workflow-canvas";
import SharedWorkflowSidebar from "../components/shared-page/shared-workflow-sidebar";
import SharedWorkflowHeader from "../components/shared-page/shared-workflow-header";
import { FlowValidationContextProvider } from "../components/flow-validation-context";
import { NodeMinimizeContextProvider } from "../components/node-minimize-context";

interface Props {
  shareToken: string;
}

const SharedWorkflowView = ({ shareToken }: Props) => {
  const trpc = useTRPC();
  const router = useRouter();

  const { data: session } = authClient.useSession();
  const isLoggedIn = !!session?.user;

  const { data: workflow } = useSuspenseQuery(
    trpc.workflows.getPublic.queryOptions({ shareToken }),
  );

  const forkWorkflow = useMutation(
    trpc.workflows.fork.mutationOptions({
      onSuccess: (forkedWorkflow) => {
        toast.success("Workflow saved to your account!");
        router.push(`/workflow/editor/${forkedWorkflow.id}`);
      },
      onError: (error) => {
        if (error.message.includes("UNAUTHORIZED")) {
          toast.error("Please sign in to save this workflow");
          router.push(`/sign-in?redirect=/workflow/shared/${shareToken}`);
        } else {
          toast.error("Failed to save workflow: " + error.message);
        }
      },
    }),
  );

  const handleFork = () => {
    if (!isLoggedIn) {
      router.push(`/sign-in?redirect=/workflow/shared/${shareToken}`);
      return;
    }
    forkWorkflow.mutate({ shareToken });
  };

  // Parse workflow definition for preview
  const workflowDefinition = useMemo(() => {
    try {
      return JSON.parse(workflow.definition);
    } catch {
      return { nodes: [], edges: [] };
    }
  }, [workflow.definition]);

  const nodeCount = workflowDefinition.nodes?.length ?? 0;

  // Prepare workflow details for sidebar
  const workflowDetails = useMemo(
    () => ({
      name: workflow.name,
      description: workflow.description,
      createdAt: new Date(workflow.createdAt),
      nodeCount,
    }),
    [workflow.name, workflow.description, workflow.createdAt, nodeCount],
  );

  return (
    <div className="flex flex-col h-full w-full overflow-hidden bg-accent">
      <section className="flex flex-1 overflow-hidden min-w-0">
        <SharedWorkflowSidebar workflow={workflowDetails} />
        <div className="flex flex-1 flex-col select-none min-w-0 overflow-hidden">
          <SharedWorkflowHeader
            workflowName={workflow.name}
            isLoggedIn={isLoggedIn}
            isPending={forkWorkflow.isPending}
            onFork={handleFork}
          />
          <div className="flex-1 overflow-hidden bg-muted">
            <FlowValidationContextProvider>
              <NodeMinimizeContextProvider>
                <ReactFlowProvider>
                  <SharedWorkflowCanvas
                    nodes={workflowDefinition.nodes || []}
                    edges={workflowDefinition.edges || []}
                    viewport={workflowDefinition.viewport}
                  />
                </ReactFlowProvider>
              </NodeMinimizeContextProvider>
            </FlowValidationContextProvider>
          </div>
        </div>
      </section>
    </div>
  );
};

export default SharedWorkflowView;

export const SharedWorkflowLoading = () => (
  <div className="flex flex-col h-full w-full overflow-hidden">
    <section className="flex flex-1 overflow-hidden min-w-0">
      <SharedWorkflowSidebar workflow={null} />
      <div className="flex flex-1 flex-col select-none min-w-0 overflow-hidden">
        <SharedWorkflowHeader
          workflowName={null}
          isLoggedIn={false}
          isPending={false}
          onFork={() => {}}
        />
        <div className="flex-1 flex items-center justify-center bg-muted">
          <LoadingState
            title="Loading Shared Workflow"
            description="Please wait..."
          />
        </div>
      </div>
    </section>
  </div>
);

export const SharedWorkflowError = () => (
  <div className="flex flex-col h-full w-full bg-accent">
    <section className="flex flex-1 overflow-hidden min-w-0">
      <SharedWorkflowSidebar workflow={null} />
      <div className="flex flex-1 flex-col select-none min-w-0 overflow-hidden">
        <header className="flex px-2 sm:px-4 items-center py-2 sm:py-3 border-b bg-background justify-between">
          <Link
            href="/home"
            className="text-foreground hover:text-primary text-sm sm:text-base"
          >
            Home
          </Link>
        </header>
        <div className="flex-1 flex items-center justify-center">
          <ErrorState
            title="Workflow Not Found"
            description="This workflow may have been unshared or deleted."
          />
        </div>
      </div>
    </section>
  </div>
);
