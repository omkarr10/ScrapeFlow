"use client";

import { Button } from "@/components/ui/button";
import { PlayIcon } from "lucide-react";
import React from "react";
import { useTRPC } from "@/trpc/client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useReactFlow } from "@xyflow/react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useExecutionPlan } from "@/modules/workflows/hooks/use-execution-plan";
import { useWorkflowEditor } from "../workflow-editor-context";

interface Props {
  workflowId: string;
}

const ExecuteWorkflowButton = ({ workflowId }: Props) => {
  const generate = useExecutionPlan();
  const { toObject } = useReactFlow();
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const router = useRouter();
  const { setStatus, markAsSaved } = useWorkflowEditor();

  // Update workflow mutation (save before run)
  const updateWorkflow = useMutation(
    trpc.workflows.update.mutationOptions({
      onError: (error) => {
        toast.error("Failed to save workflow: " + error.message);
        setStatus("unsaved");
      },
    }),
  );

  // Define the execute workflow mutation
  const executeWorkflowMutation = useMutation(
    trpc.workflows.executeWorkflow.mutationOptions({
      onSuccess: () => {
        console.log("Workflow execution completed on server");
      },
      onError: (error) => {
        toast.error("Execution failed: " + error.message);
        setStatus("saved");
      },
    }),
  );

  const runWorkFlow = useMutation(
    trpc.workflows.run.mutationOptions({
      onSuccess: async (data) => {
        router.push(`/workflow/runs/${workflowId}/${data.id}`);
        toast.success("Workflow execution started!", {
          id: "flow-execution-success",
        });

        executeWorkflowMutation.mutate({
          executionId: data.id,
          workflowId: workflowId,
        });
      },
      onError: (error) => {
        toast.error("Something went wrong: " + error.message, {
          id: "flow-execution-error",
        });
        setStatus("saved");
      },
    }),
  );

  const handleExecute = async () => {
    const plan = generate();
    if (!plan) {
      return;
    }

    const flowDefinition = JSON.stringify(toObject());

    // Step 2: Save workflow to backend
    setStatus("saving");
    try {
      await updateWorkflow.mutateAsync({
        id: workflowId,
        definition: flowDefinition,
      });

      // Invalidate queries to keep UI in sync
      await queryClient.invalidateQueries(
        trpc.workflows.getMany.queryOptions({}),
      );

      // Step 3: Mark as saved in editor state
      markAsSaved();
      setStatus("running");

      // Step 4: Execute workflow
      runWorkFlow.mutate({
        workflowId,
        flowDefinition,
      });
    } catch (error) {
      // Save failed - error is shown by mutation's onError
      setStatus("unsaved");
    }
  };

  const isPending =
    updateWorkflow.isPending ||
    runWorkFlow.isPending ||
    executeWorkflowMutation.isPending;

  return (
    <Button
      variant="default"
      size="sm"
      onClick={handleExecute}
      disabled={isPending}
      className="p-2 sm:p-3 gap-1"
    >
      <PlayIcon className="size-4" />
      <span className="hidden lg:inline">
        {updateWorkflow.isPending
          ? "Saving..."
          : runWorkFlow.isPending
            ? "Starting..."
            : "Run"}
      </span>
    </Button>
  );
};

export default ExecuteWorkflowButton;
