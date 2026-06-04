"use client";

import { DataPagination } from "@/components/data-pagination";
import EmptyState from "@/components/empty-state";
import { ExecutionsDataTable } from "@/components/history-data-table";
import TooltipWrapper from "@/components/tooltip-wrapper";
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
import { Separator } from "@/components/ui/separator";
import { useConfirm } from "@/components/use-confirm";
import { cn } from "@/lib/utils";
import { datesToDurationString } from "@/modules/workflows/lib/helper-functions";
import {
  WorkflowExecution,
  WorkflowGetExecution,
} from "@/modules/workflows/types";
import { useTRPC } from "@/trpc/client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ColumnDef } from "@tanstack/react-table";
import { formatDistanceToNow } from "date-fns";
import {
  Activity,
  Calendar,
  CircleCheckIcon,
  CircleXIcon,
  ClockArrowUpIcon,
  ClockIcon,
  EllipsisVertical,
  Eye,
  Loader2Icon,
  TrashIcon,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

interface Props {
  data: WorkflowExecution;
  filters: any;
  setFilters: (filters: any) => void;
}

type ExecutionRow = {
  id: string;
  createdAt: string;
  userId: string;
  definition: string | null;
  status: "PENDING" | "RUNNING" | "COMPLETED" | "FAILED";
  workflowId: string;
  trigger: "MANUAL" | "CRON";
  startedAt: string | null;
  completedAt: string | null;
};

const statusColorMap = {
  COMPLETED:
    "bg-green-500/20 text-green-800 border-green-800/5 dark:bg-green-500/40 dark:text-green-200 dark:border-green-400/30",
  FAILED:
    "bg-red-500/20 text-red-800 border-red-800/5 dark:bg-red-500/40 dark:text-red-200 dark:border-red-400/30",
  RUNNING:
    "bg-blue-500/20 text-blue-800 border-blue-800/5 dark:bg-blue-500/40 dark:text-blue-200 dark:border-blue-400/30",
  PENDING:
    "bg-yellow-500/20 text-yellow-800 border-yellow-800/5 dark:bg-yellow-500/40 dark:text-yellow-200 dark:border-yellow-400/30",
  MANUAL:
    "bg-purple-500/20 text-purple-800 border-purple-800/5 dark:bg-purple-500/40 dark:text-purple-200 dark:border-purple-400/30",
  CRON: "bg-blue-500/20 text-blue-800 border-blue-800/5 dark:bg-blue-500/40 dark:text-blue-200 dark:border-blue-400/30",
};

const statusIconMap = {
  COMPLETED: CircleCheckIcon,
  FAILED: CircleXIcon,
  RUNNING: Loader2Icon,
  PENDING: ClockArrowUpIcon,
  MANUAL: Activity,
  CRON: ClockIcon,
};

const WorkflowHistoryViewer = ({ data, filters, setFilters }: Props) => {
  return (
    <div className="p-4 sm:p-8 py-4 pb-2 text-accent-foreground h-full bg-muted max-w-full">
      <div className="flex flex-col">
        <div className="flex justify-between items-center">
          <div className="flex flex-col">
            <h1 className="text-lg sm:text-xl font-bold">
              Workflow Executions
            </h1>
            <p className="text-xs text-muted-foreground">
              Workflow Executions History
            </p>
          </div>
        </div>
      </div>

      <div className="flex-1 py-4 flex flex-col gap-y-4">
        <ExecutionsDataTable columns={columns} data={data.items} />
        <DataPagination
          page={filters.page}
          totalPages={data.totalPages}
          onPageChange={(page) => setFilters({ page })}
        />
        {data.items.length === 0 && (
          <EmptyState
            title="No Executions Found"
            description="There are no executions available for this workflow yet."
          />
        )}
      </div>
    </div>
  );
};

export default WorkflowHistoryViewer;

const columns: ColumnDef<ExecutionRow>[] = [
  {
    accessorKey: "id",
    header: "Execution Id",
    cell: ({ row }) => {
      const triggerStatus = row.original.trigger as keyof typeof statusIconMap;
      const TriggerIcon = statusIconMap[triggerStatus];
      const duration = datesToDurationString(
        row.original.completedAt ? new Date(row.original.completedAt) : null,
        row.original.startedAt ? new Date(row.original.startedAt) : null,
      );
      const startedAt = formatDistanceToNow(
        row.original.startedAt ? new Date(row.original.startedAt) : new Date(),
        { addSuffix: true },
      );

      return (
        <div className="flex flex-col gap-2">
          <div className="flex flex-row justify-between items-start gap-2">
            <span className="font-semibold capitalize truncate text-xs lg:text-sm max-w-[180px] lg:max-w-none">
              {row.original.id}
            </span>
          </div>

          {/* Row 2: Trigger, Duration, Started At */}
          <div className="flex flex-row flex-wrap gap-x-3 gap-y-1 items-center text-xs text-muted-foreground">
            {/* Trigger */}
            <div className="flex items-center gap-1">
              <Badge
                variant="outline"
                className={cn(
                  "capitalize [&>svg]:size-3 text-muted-foreground flex items-center gap-1 px-1.5 py-0.5 text-xs",
                  statusColorMap[triggerStatus],
                )}
              >
                <TriggerIcon />
                {row.original.trigger}
              </Badge>
            </div>

            {/* Duration */}
            {duration && (
              <div className="flex items-center gap-1">
                <ClockIcon className="size-3" />
                <span>{duration}</span>
              </div>
            )}

            {/* Started At */}
            <div className="flex items-center gap-1">
              <Calendar className="size-3" />
              <span>{startedAt}</span>
            </div>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.original.status as keyof typeof statusIconMap;
      const StatusIcon = statusIconMap[status] || ClockIcon;

      return (
        <div className="flex flex-col gap-2">
          <Badge
            variant="outline"
            className={cn(
              "capitalize [&>svg]:size-3 lg:[&>svg]:size-4 text-muted-foreground flex items-center gap-1 px-1.5 lg:px-2 py-1 text-xs shrink-0",
              statusColorMap[status],
            )}
          >
            <StatusIcon
              className={cn(
                "size-3 lg:size-4",
                status === "RUNNING" && "animate-spin",
              )}
            />
            <span className="hidden lg:inline">{row.original.status}</span>
          </Badge>
        </div>
      );
    },
  },

  {
    id: "options",
    header: "Options",
    cell: ({ row }) => {
      const trpc = useTRPC();
      const queryClient = useQueryClient();

      const removeWorkflowExecution = useMutation(
        trpc.workflows.removeExecution.mutationOptions({
          onSuccess: async () => {
            await queryClient.invalidateQueries(
              trpc.workflows.getExecutionHistory.queryOptions({
                workflowId: row.original.workflowId,
              }),
            );
            toast.success("Workflow execution deleted successfully");
          },

          onError: (error) => {
            toast.error(error.message);
          },
        }),
      );

      const [RemoveConfirmation, confirmRemove] = useConfirm(
        "Are you sure?",
        "This action will permanently remove this workflow execution.",
        {
          buttonText: "Delete",
          buttonVariant: "destructive",
        },
      );

      const handleRemoveWorkflow = async () => {
        const ok = await confirmRemove();
        if (!ok) return;

        await removeWorkflowExecution.mutateAsync({ id: row.original.id });
      };

      return (
        <>
          <RemoveConfirmation />

          <div className="flex items-center gap-2 sm:gap-4 justify-end">
            <Link
              href={`/workflow/runs/${row.original.workflowId}/${row.original.id}`}
            >
              <Button
                variant="outline"
                size="sm"
                className="h-8 px-2 sm:px-3 gap-1"
              >
                <Eye size={16} />
                <span className="hidden lg:inline">View</span>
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

                {/* Delete Option */}
                <DropdownMenuItem
                  className="text-destructive flex items-center gap-2"
                  onClick={handleRemoveWorkflow}
                  disabled={removeWorkflowExecution.isPending}
                >
                  <TrashIcon size={16} className="text-destructive" />
                  {removeWorkflowExecution.isPending ? "Deleting..." : "Delete"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </>
      );
    },
  },
];
