"use client";

import { Button } from "@/components/ui/button";
import { Upload } from "lucide-react";
import React from "react";
import { useTRPC } from "@/trpc/client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useReactFlow } from "@xyflow/react";
import { toast } from "sonner";
import { useExecutionPlan } from "@/modules/workflows/hooks/use-execution-plan";
import { useWorkflowEditor } from "../workflow-editor-context";

interface Props {
  workflowId: string;
}

const PublishWorkflowButton = ({ workflowId }: Props) => {
  const generate = useExecutionPlan();
  const { toObject } = useReactFlow();
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const { setStatus, markAsSaved } = useWorkflowEditor();

  // Update workflow mutation (save before publish)
  const updateWorkflow = useMutation(
    trpc.workflows.update.mutationOptions({
      onError: (error) => {
        toast.error("Failed to save workflow: " + error.message);
        setStatus("unsaved");
      },
    }),
  );

  // Publish workflow mutation
  const publishWorkflow = useMutation(
    trpc.workflows.publish.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries(
          trpc.workflows.getMany.queryOptions({}),
        );
        await queryClient.invalidateQueries(
          trpc.workflows.getOne.queryOptions({ id: workflowId }),
        );
        toast.success("Workflow published successfully!");
        setStatus("saved");
      },
      onError: (error) => {
        toast.error("Failed to publish: " + error.message);
        setStatus("saved"); // Still saved, just not published
      },
    }),
  );

  const handlePublish = async () => {
    // Step 1: Validate workflow
    const plan = generate();
    if (!plan) {
      // Validation failed - generate() shows the error toast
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

      // Step 4: Publish workflow
      setStatus("publishing");
      publishWorkflow.mutate({
        workflowId,
        flowDefinition,
      });
    } catch (error) {
      // Save failed - error is shown by mutation's onError
      setStatus("unsaved");
    }
  };

  const isPending = updateWorkflow.isPending || publishWorkflow.isPending;

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handlePublish}
      disabled={isPending}
      className="p-2 sm:p-3 gap-1 border-2"
    >
      <Upload className="size-4" />
      <span className="hidden lg:inline">
        {updateWorkflow.isPending
          ? "Saving..."
          : publishWorkflow.isPending
            ? "Publishing..."
            : "Publish"}
      </span>
    </Button>
  );
};

export default PublishWorkflowButton;
