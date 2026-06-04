"use client";

import { Button } from "@/components/ui/button";
import { Save } from "lucide-react";
import React from "react";
import { useTRPC } from "@/trpc/client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useReactFlow } from "@xyflow/react";
import { toast } from "sonner";
import { useWorkflowEditor } from "../workflow-editor-context";
import { cn } from "@/lib/utils";

interface Props {
  workflowId: string;
}

const SaveWorkflowButton = ({ workflowId }: Props) => {
  const { toObject } = useReactFlow();
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const { setStatus, markAsSaved, isDirty } = useWorkflowEditor();

  const updateWorkflow = useMutation(
    trpc.workflows.update.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries(
          trpc.workflows.getMany.queryOptions({}),
        );
        await queryClient.invalidateQueries(
          trpc.workflows.getOne.queryOptions({ id: workflowId }),
        );
        markAsSaved();
        setStatus("saved");
        toast.success("Workflow saved successfully!");
      },
      onError: (error) => {
        toast.error("Failed to save workflow: " + error.message);
        setStatus("unsaved");
      },
    }),
  );

  const handleSave = async () => {
    const flowDefinition = JSON.stringify(toObject());

    setStatus("saving");
    updateWorkflow.mutate({
      id: workflowId,
      definition: flowDefinition,
    });
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleSave}
      disabled={updateWorkflow.isPending || !isDirty}
      className={cn("p-2 sm:p-3 gap-1 border-2", "disabled:opacity-50")}
    >
      <Save className="size-4" />
      <span className="hidden lg:inline">
        {updateWorkflow.isPending ? "Saving..." : "Save"}
      </span>
    </Button>
  );
};

export default SaveWorkflowButton;
