"use client";

import { ColumnDef } from "@tanstack/react-table";
import { WorkflowGetMany } from "../../types";
import { Button } from "@/components/ui/button";
import {
  RocketIcon,
  ClockArrowUpIcon,
  EllipsisVertical,
  TrashIcon,
  PlayIcon,
  CopyIcon,
  PencilRuler,
  Pen,
  CornerDownRightIcon,
  Calendar,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import TooltipWrapper from "@/components/tooltip-wrapper";
import { useConfirm } from "@/components/use-confirm";
import { useTRPC } from "@/trpc/client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { UpdateWorkflowDialog } from "./update-workflow-dialog";
import { useState } from "react";
import { ScheduleWorkflowDialog } from "./schedule-workflow-dialog";

const statusIconMap = {
  draft: ClockArrowUpIcon,
  published: RocketIcon,
};

const statusColorMap = {
  draft:
    "bg-yellow-500/20 text-yellow-800 border-yellow-800/5 dark:bg-yellow-500/40 dark:text-yellow-200 dark:border-yellow-400/30",
  published:
    "bg-green-500/20 text-green-800 border-green-800/5 dark:bg-green-500/40 dark:text-green-200 dark:border-green-400/30",
};

export const columns: ColumnDef<WorkflowGetMany[number]>[] = [
  {
    accessorKey: "name",
    header: "Workflow Name",
    cell: ({ row }) => {
      const status = row.original.status as keyof typeof statusIconMap;
      const Icon = statusIconMap[status];
      return (
        <>
          <div className="flex flex-col">
            <div className="flex flex-row gap-x-2 lg:gap-x-4 items-center flex-wrap">
              <span className="font-semibold capitalize truncate max-w-[140px] lg:max-w-none text-sm lg:text-base">
                {row.original.name}
              </span>
              <Badge
                variant="outline"
                className={cn(
                  "capitalize [&>svg]:size-3 lg:[&>svg]:size-4 text-muted-foreground flex items-center gap-1 py-0.5 lg:py-1 px-1.5 lg:px-2 text-xs",
                  statusColorMap[status],
                )}
              >
                <Icon />
                <span className="hidden lg:inline">{row.original.status}</span>
              </Badge>
            </div>
            <span className="text-xs lg:text-sm text-muted-foreground flex items-center gap-1 mt-1 max-w-[180px] lg:max-w-[420px] truncate">
              <CornerDownRightIcon
                size={14}
                className="shrink-0 hidden lg:inline"
              />
              <span className="truncate">
                {row.original.description || "No description"}
              </span>
            </span>
          </div>
        </>
      );
    },
  },
  {
    id: "options",
    header: "Options",
    cell: ({ row }) => {
      const trpc = useTRPC();
      const queryClient = useQueryClient();
      const isPublished = row.original.status === "published";
      const router = useRouter();
      const [updateWorkflowDialogOpen, setUpdateWorkflowDialogOpen] =
        useState(false);
      const [scheduleWorkflowDialogOpen, setScheduleWorkflowDialogOpen] =
        useState(false);

      const executeWorkflowMutation = useMutation(
        trpc.workflows.executeWorkflow.mutationOptions({
          onError: (error) => {
            toast.error("Execution failed: " + error.message);
          },
        }),
      );

      const runWorkflow = useMutation(
        trpc.workflows.run.mutationOptions({
          onSuccess: async (data) => {
            router.push(`/workflow/runs/${row.original.id}/${data.id}`);
            toast.success("Workflow execution started!");

            executeWorkflowMutation.mutate({
              executionId: data.id,
              workflowId: row.original.id,
            });
          },
          onError: (error) => {
            toast.error("Execution failed: " + error.message);
          },
        }),
      );

      const handleDuplicateWorkflow = () => {
        duplicateWorkflow.mutate({ id: row.original.id });
      };

      const duplicateWorkflow = useMutation(
        trpc.workflows.duplicate.mutationOptions({
          onSuccess: async (data) => {
            await queryClient.invalidateQueries(
              trpc.workflows.getMany.queryOptions({}),
            );
            toast.success(`Workflow duplicated: ${data.name}`);
          },
          onError: (error) => {
            toast.error(error.message);
          },
        }),
      );

      const removeWorkflow = useMutation(
        trpc.workflows.remove.mutationOptions({
          onSuccess: async () => {
            await queryClient.invalidateQueries(
              trpc.workflows.getMany.queryOptions({}),
            );
            toast.success("Workflow deleted successfully");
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

      const handleRemoveWorkflow = async () => {
        const ok = await confirmRemove();
        if (!ok) return;

        await removeWorkflow.mutateAsync({ id: row.original.id });
      };

      const handleExecuteWorkflow = () => {
        runWorkflow.mutate({
          workflowId: row.original.id,
        });
      };

      return (
        <>
          <RemoveConfirmation />
          <UpdateWorkflowDialog
            open={updateWorkflowDialogOpen}
            onOpenChange={setUpdateWorkflowDialogOpen}
            initialValues={row.original}
          />

          <ScheduleWorkflowDialog
            open={scheduleWorkflowDialogOpen}
            onOpenChange={setScheduleWorkflowDialogOpen}
            initialValues={row.original}
          />
          <div className="flex items-center gap-2 sm:gap-4 justify-end">
            {isPublished && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleExecuteWorkflow}
                disabled={
                  runWorkflow.isPending || executeWorkflowMutation.isPending
                }
                className="h-8 px-2 sm:px-3 gap-1"
              >
                <PlayIcon size={16} />
                <span className="hidden lg:inline">
                  {runWorkflow.isPending ? "Starting..." : "Run"}
                </span>
              </Button>
            )}
            <Link href={`/workflow/editor/${row.original.id}`}>
              <Button
                variant="outline"
                size="sm"
                className="h-8 px-2 sm:px-3 gap-1"
              >
                <PencilRuler size={16} />
                <span className="hidden lg:inline">Editor</span>
              </Button>
            </Link>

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
                  onClick={() => setUpdateWorkflowDialogOpen(true)}
                >
                  <Pen size={16} />
                  Update
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                {row.original.status === "published" && (
                  <>
                    <DropdownMenuItem
                      className="flex items-center gap-2 text-foreground"
                      onClick={() => setScheduleWorkflowDialogOpen(true)}
                    >
                      <Calendar size={16} />
                      Schedule
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                  </>
                )}

                <DropdownMenuItem
                  className="flex items-center gap-2 text-foreground"
                  onClick={handleDuplicateWorkflow}
                  disabled={duplicateWorkflow.isPending}
                >
                  <CopyIcon size={16} />
                  {duplicateWorkflow.isPending ? "Duplicating..." : "Duplicate"}
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                {/* Delete Option */}
                <DropdownMenuItem
                  className="text-destructive flex items-center gap-2"
                  onClick={handleRemoveWorkflow}
                  disabled={removeWorkflow.isPending}
                >
                  <TrashIcon size={16} className="text-destructive" />
                  {removeWorkflow.isPending ? "Deleting..." : "Delete"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </>
      );
    },
  },
];
