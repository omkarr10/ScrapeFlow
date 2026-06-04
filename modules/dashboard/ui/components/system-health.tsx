"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useTRPC } from "@/trpc/client";
import { useQuery } from "@tanstack/react-query";
import {
  ActivityIcon,
  CheckCircle2Icon,
  AlertTriangleIcon,
  XCircleIcon,
  WifiIcon,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export const SystemHealth = () => {
  const trpc = useTRPC();
  const { data: stats, isLoading } = useQuery(
    trpc.dashboard.getStats.queryOptions(),
  );

  if (isLoading) {
    return <SystemHealthLoading />;
  }

  const successRate = stats?.successRate ?? 0;

  // Determine health status based on success rate
  let healthStatus: "excellent" | "good" | "warning" | "critical";
  let statusConfig: {
    label: string;
    color: string;
    bgColor: string;
    icon: typeof CheckCircle2Icon;
    ringColor: string;
  };

  if (successRate >= 90) {
    healthStatus = "excellent";
    statusConfig = {
      label: "Excellent",
      color: "text-green-600",
      bgColor: "bg-green-500",
      icon: CheckCircle2Icon,
      ringColor: "stroke-green-500",
    };
  } else if (successRate >= 70) {
    healthStatus = "good";
    statusConfig = {
      label: "Good",
      color: "text-blue-600",
      bgColor: "bg-blue-500",
      icon: CheckCircle2Icon,
      ringColor: "stroke-blue-500",
    };
  } else if (successRate >= 50) {
    healthStatus = "warning";
    statusConfig = {
      label: "Needs Attention",
      color: "text-yellow-600",
      bgColor: "bg-yellow-500",
      icon: AlertTriangleIcon,
      ringColor: "stroke-yellow-500",
    };
  } else {
    healthStatus = "critical";
    statusConfig = {
      label: "Critical",
      color: "text-red-600",
      bgColor: "bg-red-500",
      icon: XCircleIcon,
      ringColor: "stroke-red-500",
    };
  }

  const StatusIcon = statusConfig.icon;
  const circumference = 2 * Math.PI * 40;
  const strokeDashoffset = circumference - (successRate / 100) * circumference;

  return (
    <Card className="min-w-0 overflow-hidden">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="min-w-0">
            <CardTitle className="flex items-center gap-2">
              <ActivityIcon className="h-4 w-4 flex-shrink-0" />
              System Health
            </CardTitle>
            <CardDescription>Overall workflow performance</CardDescription>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="relative flex h-2.5 w-2.5">
              <span
                className={cn(
                  "animate-ping absolute inline-flex h-full w-full rounded-full opacity-75",
                  statusConfig.bgColor,
                )}
              />
              <span
                className={cn(
                  "relative inline-flex rounded-full h-2.5 w-2.5",
                  statusConfig.bgColor,
                )}
              />
            </span>
            <span className={cn("text-xs font-medium", statusConfig.color)}>
              {statusConfig.label}
            </span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-center py-4">
          <div className="relative h-38 w-38">
            {/* Background ring */}
            <svg className="-rotate-90" viewBox="0 0 112 112">
              <circle
                cx="56"
                cy="56"
                r="40"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                className="text-muted/30"
              />
              {/* Progress ring */}
              <circle
                cx="56"
                cy="56"
                r="40"
                fill="none"
                strokeWidth="8"
                strokeLinecap="round"
                className={cn(
                  "transition-all duration-1000",
                  statusConfig.ringColor,
                )}
                style={{
                  strokeDasharray: circumference,
                  strokeDashoffset: strokeDashoffset,
                }}
              />
            </svg>
            {/* Center content */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold">{successRate}%</span>
              <span className="text-[10px] text-muted-foreground">
                Success Rate
              </span>
            </div>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-2 pt-2 border-t">
          <div className="text-center">
            <p className="text-lg font-semibold text-green-600">
              {stats?.successfulExecutions ?? 0}
            </p>
            <p className="text-[10px] text-muted-foreground">Passed</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-semibold text-red-600">
              {stats?.failedExecutions ?? 0}
            </p>
            <p className="text-[10px] text-muted-foreground">Failed</p>
          </div>
          <div className="text-center">
            <p className="text-lg font-semibold">
              {stats?.totalExecutions ?? 0}
            </p>
            <p className="text-[10px] text-muted-foreground">Total</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

const SystemHealthLoading = () => {
  return (
    <Card>
      <CardHeader className="pb-2">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-4 w-48 mt-1" />
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-center py-4">
          <Skeleton className="h-28 w-28 rounded-full" />
        </div>
        <div className="grid grid-cols-3 gap-2 pt-2 border-t">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="text-center space-y-1">
              <Skeleton className="h-6 w-8 mx-auto" />
              <Skeleton className="h-3 w-12 mx-auto" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
