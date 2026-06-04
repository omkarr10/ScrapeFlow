"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useTRPC } from "@/trpc/client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

interface DeleteCredentialDialogProps {
  credentialId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DeleteCredentialDialog({
  credentialId,
  open,
  onOpenChange,
}: DeleteCredentialDialogProps) {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const deleteMutation = useMutation(
    trpc.credentials.remove.mutationOptions({
      onSuccess: () => {
        toast.success("Credential deleted successfully");
        queryClient.invalidateQueries({ queryKey: [["credentials"]] });
        onOpenChange(false);
      },
      onError: (error) => {
        toast.error(error.message || "Failed to delete credential");
      },
    })
  );

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Credential</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete this credential? This action cannot
            be undone. Any workflows using this credential will fail.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={() =>
              credentialId && deleteMutation.mutate({ id: credentialId })
            }
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            disabled={deleteMutation.isPending}
          >
            {deleteMutation.isPending && (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            )}
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
