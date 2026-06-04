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
  ClockIcon,
  PlayCircleIcon,
  CheckCircle2Icon,
  XCircleIcon,
  Loader2Icon,
  CalendarIcon,
  ZapIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const statusConfig = {
  PENDING: {
    label: "Pending",
    icon: ClockIcon,
    variant: "secondary" as const,
    className: "text-yellow-600 bg-yellow-100",
  },
  RUNNING: {
    label: "Running",
    icon: Loader2Icon,
    variant: "default" as const,
    className: "text-blue-600 bg-blue-100",
  },
  COMPLETED: {
    label: "Completed",
    icon: CheckCircle2Icon,
    variant: "default" as const,
    className: "text-green-600 bg-green-100",
  },
  FAILED: {
    label: "Failed",
    icon: XCircleIcon,
    variant: "destructive" as const,
    className: "text-red-600 bg-red-100",
  },
};

export const RecentExecutions = () => {
  const trpc = useTRPC();
  const { data: executions, isLoading } = useQuery(
    trpc.dashboard.getRecentExecutions.queryOptions({ limit: 5 }),
  );

  if (isLoading) {
    return <RecentExecutionsLoading />;
  }

  return (
    <Card className="min-w-0 overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <div className="flex items-center gap-2 min-w-0">
          <div className="p-1.5 rounded-lg bg-primary/10 flex-shrink-0">
            <ClockIcon className="h-4 w-4 text-primary" />
          </div>
          <div>
            <CardTitle className="text-base">Recent Runs</CardTitle>
            <CardDescription className="text-xs">
              Latest executions
            </CardDescription>
          </div>
        </div>
        <Button variant="ghost" size="sm" className="text-xs" asChild>
          <Link href="/workflows">View all</Link>
        </Button>
      </CardHeader>
      <CardContent className="pt-0">
        {executions && executions.length > 0 ? (
          <div className="space-y-2">
            {executions.slice(0, 4).map((execution) => {
              const status = statusConfig[execution.status];
              const StatusIcon = status.icon;

              return (
                <Link
                  key={execution.id}
                  href={`/workflow/runs/${execution.workflowId}?executionId=${execution.id}`}
                  className="flex items-center justify-between p-2.5 rounded-xl border hover:bg-accent/50 transition-all group"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className={cn("p-1.5 rounded-lg", status.className)}>
                      <StatusIcon
                        className={cn(
                          "h-3.5 w-3.5",
                          execution.status === "RUNNING" && "animate-spin",
                        )}
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-sm truncate">
                        {execution.workflowName}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          {execution.trigger === "MANUAL" ? (
                            <PlayCircleIcon className="h-3 w-3" />
                          ) : (
                            <CalendarIcon className="h-3 w-3" />
                          )}
                          {execution.trigger === "MANUAL"
                            ? "Manual"
                            : "Scheduled"}
                        </span>
                        <span>•</span>
                        <span>
                          {formatDistanceToNow(new Date(execution.createdAt), {
                            addSuffix: true,
                          })}
                        </span>
                      </div>
                    </div>
                  </div>
                  <Badge
                    variant="outline"
                    className={cn("text-[10px] px-1.5", status.className)}
                  >
                    {status.label}
                  </Badge>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-6 text-center">
            <div className="p-3 rounded-full bg-muted/50 mb-3">
              <ZapIcon className="h-5 w-5 text-muted-foreground/50" />
            </div>
            <p className="text-sm text-muted-foreground">No executions yet</p>
            <p className="text-xs text-muted-foreground">
              Run a workflow to see history
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export const RecentExecutionsLoading = () => {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-4 w-32" />
      </CardHeader>
      <CardContent className="h-full">
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center gap-3 p-3">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="flex-1">
                <Skeleton className="h-4 w-32 mb-2" />
                <Skeleton className="h-3 w-24" />
              </div>
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default RecentExecutions;
