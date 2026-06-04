"use client";

import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import React from "react";
import { useTRPC } from "@/trpc/client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

interface Props {
  workflowId: string;
}

const UnpublishWorkflowButton = ({ workflowId }: Props) => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const unpublishWorkflow = useMutation(
    trpc.workflows.unpublish.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries(
          trpc.workflows.getMany.queryOptions({}),
        );
        await queryClient.invalidateQueries(
          trpc.workflows.getOne.queryOptions({ id: workflowId }),
        );
        toast.success("Workflow unpublished successfully!");
      },
      onError: (error) => {
        toast.error("Failed to unpublish: " + error.message);
      },
    }),
  );

  const handleUnpublish = () => {
    unpublishWorkflow.mutate({
      workflowId,
    });
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleUnpublish}
      disabled={unpublishWorkflow.isPending}
      className="p-2 sm:p-3 gap-1 border-2"
    >
      <Download className="size-4" />
      <span className="hidden lg:inline">Unpublish</span>
    </Button>
  );
};

export default UnpublishWorkflowButton;
