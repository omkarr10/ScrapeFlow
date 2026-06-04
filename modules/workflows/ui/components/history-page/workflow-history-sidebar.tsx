"use client";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
} from "@/components/ui/sidebar";
import React from "react";
import { useSidebar } from "@/components/ui/sidebar";
import Logo from "@/components/Logo";
import { Separator } from "@/components/ui/separator";
import { WorkflowGetOne } from "@/modules/workflows/types";
import {
  CalendarIcon,
  ClockIcon,
  PlayIcon,
  ClockArrowUpIcon,
  RocketIcon,
  HashIcon,
  CalendarClockIcon,
  ActivityIcon,
  AlertCircleIcon,
  CheckCircle2Icon,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useTRPC } from "@/trpc/client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

interface SidebarProps {
  workflowData: WorkflowGetOne;
}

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

const lastRunStatusColorMap = {
  COMPLETED:
    "bg-green-500/20 text-green-800 border-green-800/5 dark:bg-green-500/40 dark:text-green-200 dark:border-green-400/30",
  FAILED:
    "bg-red-500/20 text-red-800 border-red-800/5 dark:bg-red-500/40 dark:text-red-200 dark:border-red-400/30",
  RUNNING:
    "bg-blue-500/20 text-blue-800 border-blue-800/5 dark:bg-blue-500/40 dark:text-blue-200 dark:border-blue-400/30",
  PENDING:
    "bg-yellow-500/20 text-yellow-800 border-yellow-800/5 dark:bg-yellow-500/40 dark:text-yellow-200 dark:border-yellow-400/30",
};

const lastRunStatusIconMap = {
  COMPLETED: CheckCircle2Icon,
  FAILED: AlertCircleIcon,
  RUNNING: ActivityIcon,
  PENDING: ClockArrowUpIcon,
};

const WorkflowHistorySidebar = ({ workflowData }: SidebarProps) => {
  useSidebar();
  const trpc = useTRPC();
  const router = useRouter();

  const status = workflowData.status as keyof typeof statusIconMap;
  const StatusIcon = statusIconMap[status];

  const isPublished = workflowData.status === "published";

  // Execute workflow mutations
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
        router.push(`/workflow/runs/${workflowData.id}/${data.id}`);

        toast.success("Workflow execution started!", {
          id: "workflow-execution-loading",
        });

        executeWorkflowMutation.mutate({
          executionId: data.id,
          workflowId: workflowData.id,
        });
      },
      onError: (error) => {
        toast.error("Execution failed: " + error.message, {
          id: "workflow-execution-loading",
        });
      },
    }),
  );

  const handleExecuteWorkflow = () => {
    runWorkflow.mutate({
      workflowId: workflowData.id,
    });
  };

  return (
    <Sidebar className="select-none">
      <SidebarHeader className="text-sidebar-accent-foreground py-4 bg-sidebar">
        <div className="flex justify-center">
          <Logo />
        </div>
      </SidebarHeader>

      <Separator />

      <SidebarContent className="bg-sidebar">
        {/* Workflow Info */}
        <SidebarGroup className="pt-0">
          <SidebarGroupLabel className="text-lg mt-4">
            Workflow Details
          </SidebarGroupLabel>

          <SidebarGroupLabel className="text-sm mt-4">
            Overview
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <div className="relative flex w-full min-w-0 flex-col p-4 pt-1 gap-3">
              {/* Status */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Status</span>
                <Badge
                  variant="outline"
                  className={cn(
                    "capitalize [&>svg]:size-3.5 flex items-center gap-1.5 py-1 px-2.5",
                    statusColorMap[status],
                  )}
                >
                  <StatusIcon />
                  {workflowData.status}
                </Badge>
              </div>

              {/* Workflow ID */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground flex items-center gap-1.5">
                  <HashIcon size={14} />
                  ID
                </span>
                <span className="text-xs font-mono bg-muted px-2 py-1 rounded truncate max-w-[140px]">
                  {workflowData.id}
                </span>
              </div>
            </div>
          </SidebarGroupContent>

          <Separator />

          {/* Schedule & Execution Info */}
          <SidebarGroupLabel className="text-sm mt-4">
            Schedule & Execution
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <div className="relative flex w-full min-w-0 flex-col p-4 pt-1 gap-3">
              {/* Cron Schedule */}
              {workflowData.cron && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm text-muted-foreground flex items-center gap-1.5 shrink-0">
                    <CalendarClockIcon size={14} />
                    Schedule
                  </span>
                  <span className="font-mono text-xs bg-muted px-2 py-1 rounded truncate">
                    {workflowData.cron}
                  </span>
                </div>
              )}

              {/* Next Run */}
              {workflowData.nextRunAt && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm text-muted-foreground flex items-center gap-1.5 shrink-0">
                    <CalendarIcon size={14} />
                    Next Run
                  </span>
                  <span className="text-xs font-medium text-right">
                    {formatDistanceToNow(new Date(workflowData.nextRunAt), {
                      addSuffix: true,
                    })}
                  </span>
                </div>
              )}

              {/* Last Run */}
              {workflowData.lastRunAt && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm text-muted-foreground flex items-center gap-1.5 shrink-0">
                    <ClockIcon size={14} />
                    Last Run
                  </span>
                  <span className="text-xs font-medium text-right">
                    {formatDistanceToNow(new Date(workflowData.lastRunAt), {
                      addSuffix: true,
                    })}
                  </span>
                </div>
              )}

              {/* Last Run Status */}
              {workflowData.lastRunStatus && (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm text-muted-foreground shrink-0">
                    Last Status
                  </span>
                  <Badge
                    variant="outline"
                    className={cn(
                      "capitalize [&>svg]:size-3 flex items-center gap-1 py-1.5 px-2 text-xs",
                      lastRunStatusColorMap[
                        workflowData.lastRunStatus as keyof typeof lastRunStatusColorMap
                      ],
                    )}
                  >
                    {lastRunStatusIconMap[
                      workflowData.lastRunStatus as keyof typeof lastRunStatusIconMap
                    ] &&
                      React.createElement(
                        lastRunStatusIconMap[
                          workflowData.lastRunStatus as keyof typeof lastRunStatusIconMap
                        ],
                      )}
                    {workflowData.lastRunStatus}
                  </Badge>
                </div>
              )}

              {/* No schedule message */}
              {!workflowData.cron && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 px-3 py-2 rounded">
                  <CalendarClockIcon size={14} />
                  <span>No schedule configured</span>
                </div>
              )}
            </div>
          </SidebarGroupContent>

          <Separator />

          {/* Timestamps */}
          <SidebarGroupLabel className="text-sm mt-4">
            Timestamps
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <div className="relative flex w-full min-w-0 flex-col p-4 pt-1 gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-muted-foreground">Created</span>
                <span className="text-xs font-medium text-right">
                  {formatDistanceToNow(new Date(workflowData.createdAt), {
                    addSuffix: true,
                  })}
                </span>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-muted-foreground">Updated</span>
                <span className="text-xs font-medium text-right">
                  {formatDistanceToNow(new Date(workflowData.updatedAt), {
                    addSuffix: true,
                  })}
                </span>
              </div>
            </div>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* Only show footer with Run button if workflow is published */}
      {isPublished && (
        <SidebarFooter className="bg-sidebar p-4">
          <Button
            className="w-full"
            size="sm"
            onClick={handleExecuteWorkflow}
            disabled={
              runWorkflow.isPending || executeWorkflowMutation.isPending
            }
          >
            <PlayIcon size={16} className="mr-2" />
            {runWorkflow.isPending ? "Starting..." : "Run"}
          </Button>
        </SidebarFooter>
      )}
    </Sidebar>
  );
};

export default WorkflowHistorySidebar;
