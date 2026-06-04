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
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDistanceToNow } from "date-fns";
import {
  PlayCircleIcon,
  CheckCircle2Icon,
  XCircleIcon,
  ClockIcon,
  Loader2Icon,
  ZapIcon,
  ActivityIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

const statusConfig = {
  PENDING: {
    label: "Queued",
    icon: ClockIcon,
    color: "text-yellow-600",
    bgColor: "bg-yellow-100 dark:bg-yellow-900/30",
    dotColor: "bg-yellow-500",
  },
  RUNNING: {
    label: "Running",
    icon: Loader2Icon,
    color: "text-blue-600",
    bgColor: "bg-blue-100 dark:bg-blue-900/30",
    dotColor: "bg-blue-500",
  },
  COMPLETED: {
    label: "Success",
    icon: CheckCircle2Icon,
    color: "text-green-600",
    bgColor: "bg-green-100 dark:bg-green-900/30",
    dotColor: "bg-green-500",
  },
  FAILED: {
    label: "Failed",
    icon: XCircleIcon,
    color: "text-red-600",
    bgColor: "bg-red-100 dark:bg-red-900/30",
    dotColor: "bg-red-500",
  },
};

export const ActivityFeed = () => {
  const trpc = useTRPC();
  const { data: executions, isLoading } = useQuery(
    trpc.dashboard.getRecentExecutions.queryOptions({ limit: 5 }),
  );

  if (isLoading) {
    return <ActivityFeedLoading />;
  }

  return (
    <Card className="min-w-0 overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-primary/10">
              <ActivityIcon className="h-4 w-4 text-primary" />
            </div>
            <div>
              <CardTitle className="text-base">Live Activity</CardTitle>
              <CardDescription className="text-xs">
                Recent workflow activity across your automation
              </CardDescription>
            </div>
          </div>
          {executions && executions.length > 0 && (
            <Badge variant="secondary" className="gap-1 flex-shrink-0">
              <ZapIcon className="h-3 w-3" />
              {executions.length} recent
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="pt-0 overflow-hidden">
        {executions && executions.length > 0 ? (
          <ScrollArea className="w-full">
            <div className="flex gap-4 pb-4">
              {executions.map((execution, index) => {
                const status = statusConfig[execution.status];
                const StatusIcon = status.icon;

                return (
                  <div
                    key={execution.id}
                    className={cn(
                      "flex-shrink-0 w-[280px] p-4 rounded-xl border transition-all hover:shadow-md cursor-pointer",
                      status.bgColor,
                      "hover:scale-[1.02]",
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <div
                          className={cn(
                            "p-1.5 rounded-full bg-background/80 backdrop-blur-sm",
                          )}
                        >
                          <StatusIcon
                            className={cn(
                              "h-3.5 w-3.5",
                              status.color,
                              execution.status === "RUNNING" && "animate-spin",
                            )}
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-sm truncate">
                            {execution.workflowName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatDistanceToNow(
                              new Date(execution.createdAt),
                              {
                                addSuffix: true,
                              },
                            )}
                          </p>
                        </div>
                      </div>
                      <Badge
                        variant="secondary"
                        className={cn(
                          "text-[10px] px-1.5 py-0.5 bg-background/80 backdrop-blur-sm",
                          status.color,
                        )}
                      >
                        {status.label}
                      </Badge>
                    </div>

                    {execution.status === "RUNNING" && (
                      <div className="mt-3">
                        <div className="h-1 w-full bg-background/50 rounded-full overflow-hidden">
                          <div className="h-full w-1/2 bg-blue-500 rounded-full animate-pulse" />
                        </div>
                      </div>
                    )}

                    {execution.completedAt && (
                      <div className="mt-2 pt-2 border-t border-background/50">
                        <p className="text-xs text-muted-foreground">
                          Duration:{" "}
                          {Math.round(
                            (new Date(execution.completedAt).getTime() -
                              new Date(
                                execution.startedAt || execution.createdAt,
                              ).getTime()) /
                              1000,
                          )}
                          s
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        ) : (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="p-3 rounded-full bg-muted/50 mb-3">
              <PlayCircleIcon className="h-6 w-6 text-muted-foreground/50" />
            </div>
            <p className="text-sm font-medium text-muted-foreground">
              No recent activity
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Run a workflow to see activity here
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

const ActivityFeedLoading = () => {
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <Skeleton className="h-8 w-8 rounded-lg" />
          <div className="space-y-1">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-3 w-40" />
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex gap-4">
          {[...Array(3)].map((_, i) => (
            <Skeleton
              key={i}
              className="flex-shrink-0 w-[280px] h-24 rounded-xl"
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
