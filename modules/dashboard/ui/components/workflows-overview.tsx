"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useTRPC } from "@/trpc/client";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";
import {
  FileTextIcon,
  CheckCircle2Icon,
  XCircleIcon,
  ClockIcon,
  PlusIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const statusConfig = {
  COMPLETED: {
    label: "Success",
    icon: CheckCircle2Icon,
    className:
      "text-green-600 bg-green-100 dark:text-green-200 dark:bg-green-500/40",
  },
  FAILED: {
    label: "Failed",
    icon: XCircleIcon,
    className: "text-red-600 bg-red-100 dark:text-red-200 dark:bg-red-500/40",
  },
  null: {
    label: "Never run",
    icon: ClockIcon,
    className: "text-muted-foreground bg-muted",
  },
};

export const WorkflowsOverview = () => {
  const trpc = useTRPC();
  const { data: workflows, isLoading } = useQuery(
    trpc.dashboard.getWorkflowsOverview.queryOptions(),
  );

  if (isLoading) {
    return <WorkflowsOverviewLoading />;
  }

  return (
    <Card className="min-w-0 overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <div className="flex items-center gap-2 min-w-0">
          <div className="p-1.5 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 flex-shrink-0">
            <FileTextIcon className="h-4 w-4 text-primary" />
          </div>
          <div>
            <CardTitle className="text-base">Your Workflows</CardTitle>
            <CardDescription className="text-xs">
              Active automations
            </CardDescription>
          </div>
        </div>
        <Button size="sm" className="gap-1 shadow-sm" asChild>
          <Link href="/workflows">
            <PlusIcon className="h-3.5 w-3.5" />
            New
          </Link>
        </Button>
      </CardHeader>
      <CardContent className="pt-0">
        {workflows && workflows.length > 0 ? (
          <div className="space-y-2">
            {workflows.map((workflow) => {
              const lastRunStatus = workflow.lastRunStatus as
                | "COMPLETED"
                | "FAILED"
                | null;
              const status = statusConfig[lastRunStatus || "null"];
              const StatusIcon = status.icon;

              return (
                <Link
                  key={workflow.id}
                  href={`/workflow/editor/${workflow.id}`}
                  className="flex items-center justify-between p-3 rounded-xl border hover:bg-accent/50 transition-all group hover:shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "p-2 rounded-lg transition-colors",
                        workflow.status === "published"
                          ? "bg-green-500/10 group-hover:bg-green-500/20"
                          : "bg-muted group-hover:bg-muted/80",
                      )}
                    >
                      <FileTextIcon
                        className={cn(
                          "h-4 w-4",
                          workflow.status === "published"
                            ? "text-green-600"
                            : "text-muted-foreground",
                        )}
                      />
                    </div>
                    <div>
                      <p className="font-medium text-sm">{workflow.name}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Badge
                          variant={
                            workflow.status === "published"
                              ? "default"
                              : "secondary"
                          }
                          className="text-[10px] px-1.5 py-0"
                        >
                          {workflow.status}
                        </Badge>
                        {workflow.lastRunAt && (
                          <>
                            <span>•</span>
                            <span>
                              {formatDistanceToNow(
                                new Date(workflow.lastRunAt),
                                { addSuffix: true },
                              )}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <div
                    className={cn(
                      "p-1.5 rounded-lg transition-colors",
                      status.className,
                    )}
                  >
                    <StatusIcon className="h-3.5 w-3.5" />
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="p-4 rounded-full bg-muted/50 mb-4">
              <FileTextIcon className="h-8 w-8 text-muted-foreground/50" />
            </div>
            <p className="text-sm font-medium text-muted-foreground">
              No workflows yet
            </p>
            <p className="text-xs text-muted-foreground mb-4">
              Create your first workflow to get started
            </p>
            <Button size="sm" asChild>
              <Link href="/workflows">
                <PlusIcon className="h-4 w-4 mr-1" />
                Create Workflow
              </Link>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export const WorkflowsOverviewLoading = () => {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-6 w-36" />
        <Skeleton className="h-4 w-40" />
      </CardHeader>
      <CardContent className="h-full">
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center gap-3 p-3">
              <Skeleton className="h-10 w-10 rounded-lg" />
              <div className="flex-1">
                <Skeleton className="h-4 w-32 mb-2" />
                <Skeleton className="h-3 w-24" />
              </div>
              <Skeleton className="h-7 w-7 rounded-full" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default WorkflowsOverview;
