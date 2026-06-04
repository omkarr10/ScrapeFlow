"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EllipsisVertical, Pen, TrashIcon, Plug } from "lucide-react";
import {
  CredentialGetMany,
  CredentialType,
  CredentialTypeConfig,
} from "../../types";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useTRPC } from "@/trpc/client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useConfirm } from "@/components/use-confirm";
import TooltipWrapper from "@/components/tooltip-wrapper";
import { UpdateCredentialDialog } from "./update-credential-dialog";
import { useState } from "react";

const providerColorMap = {
  OPENAI:
    "bg-emerald-500/20 text-emerald-800 border-emerald-800/10 dark:bg-emerald-500/40 dark:text-emerald-200 dark:border-emerald-400/30",
  ANTHROPIC:
    "bg-orange-500/20 text-orange-800 border-orange-800/10 dark:bg-orange-500/40 dark:text-orange-200 dark:border-orange-400/30",
  GEMINI:
    "bg-blue-500/20 text-blue-800 border-blue-800/10 dark:bg-blue-500/40 dark:text-blue-200 dark:border-blue-400/30",
  GROQ: "bg-purple-500/20 text-purple-800 border-purple-800/10 dark:bg-purple-500/40 dark:text-purple-200 dark:border-purple-400/30",
  OLLAMA:
    "bg-slate-500/20 text-slate-800 border-slate-800/10 dark:bg-slate-500/40 dark:text-slate-200 dark:border-slate-400/30",
  OPENROUTER:
    "bg-indigo-500/20 text-indigo-800 border-indigo-800/10 dark:bg-indigo-500/40 dark:text-indigo-200 dark:border-indigo-400/30",
  CUSTOM: "bg-muted text-muted-foreground border-border",
};

export const columns: ColumnDef<CredentialGetMany[number]>[] = [
  {
    accessorKey: "name",
    header: "Credential",
    cell: ({ row }) => {
      const type = row.original.type as CredentialType;
      const date = new Date(row.original.createdAt);
      const createdAt = formatDistanceToNow(date, { addSuffix: true });

      return (
        <div className="flex flex-col gap-1.5">
          {/* Row 1: Name */}
          <span className="font-semibold capitalize text-sm lg:text-base">
            {row.original.name}
          </span>
          {/* Row 2: Provider badge and created date */}
          <div className="flex flex-row flex-wrap gap-2 items-center">
            <Badge
              variant="outline"
              className={cn(
                "capitalize [&>svg]:size-3 text-muted-foreground flex items-center gap-1 py-0.5 px-1.5 text-xs",
                providerColorMap[type],
              )}
            >
              {CredentialTypeConfig[type].label}
            </Badge>
            <span className="text-xs text-muted-foreground">{createdAt}</span>
          </div>
        </div>
      );
    },
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const trpc = useTRPC();
      const queryClient = useQueryClient();
      const [updateCredentialDialogOpen, setUpdateCredentialDialogOpen] =
        useState(false);

      const removeCredential = useMutation(
        trpc.credentials.remove.mutationOptions({
          onSuccess: async () => {
            await queryClient.invalidateQueries(
              trpc.credentials.getMany.queryOptions({}),
            );
            toast.success("Credential deleted successfully");
          },
          onError: (error) => {
            toast.error(error.message);
          },
        }),
      );

      const [RemoveConfirmation, confirmRemove] = useConfirm(
        "Are you sure?",
        "This action will permanently remove this workflow.",
        {
          buttonText: "Delete",
          buttonVariant: "destructive",
        },
      );

      const handleRemoveCredential = async () => {
        const ok = await confirmRemove();
        if (!ok) return;

        await removeCredential.mutateAsync({ id: row.original.id });
      };

      const testConnection = useMutation(
        trpc.credentials.testConnection.mutationOptions({
          onSuccess: (data) => {
            if (data.success) {
              toast.success(data.message || "Connection successful!");
            } else {
              toast.error(data.message || "Connection failed");
            }
          },
          onError: (error) => {
            toast.error(error.message || "Failed to test connection");
          },
        }),
      );

      const handleTestConnection = async () => {
        await testConnection.mutateAsync({ id: row.original.id });
      };

      return (
        <>
          <RemoveConfirmation />
          <UpdateCredentialDialog
            open={updateCredentialDialogOpen}
            onOpenChange={setUpdateCredentialDialogOpen}
            initialValues={row.original}
          />
          <div className="flex items-center gap-2 sm:gap-4 justify-end">
            <Button
              variant="outline"
              size="sm"
              onClick={handleTestConnection}
              disabled={testConnection.isPending}
              className="h-8 px-2 sm:px-3 gap-1"
            >
              <Plug size={16} />
              <span className="hidden sm:inline">
                {testConnection.isPending ? "Testing..." : "Test"}
              </span>
            </Button>
            <DropdownMenu>
              <TooltipWrapper content="More options">
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm">
                    <EllipsisVertical size={16} />
                  </Button>
                </DropdownMenuTrigger>
              </TooltipWrapper>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                <DropdownMenuSeparator />

                <DropdownMenuItem
                  className="flex items-center gap-2 text-foreground"
                  onClick={() => setUpdateCredentialDialogOpen(true)}
                >
                  <Pen size={16} />
                  Update
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                {/* Delete Option */}
                <DropdownMenuItem
                  className="text-destructive flex items-center gap-2"
                  onClick={handleRemoveCredential}
                  disabled={removeCredential.isPending}
                >
                  <TrashIcon size={16} className="text-destructive" />
                  {removeCredential.isPending ? "Deleting..." : "Delete"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </>
      );
    },
  },
];
