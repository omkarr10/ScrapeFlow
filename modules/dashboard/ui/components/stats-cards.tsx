"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useTRPC } from "@/trpc/client";
import {
  CheckCircle2Icon,
  FileTextIcon,
  PlayCircleIcon,
  XCircleIcon,
  TrendingUpIcon,
  TrendingDownIcon,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import { cn } from "@/lib/utils";

export const StatsCards = () => {
  const trpc = useTRPC();
  const { data: stats, isLoading } = useQuery(
    trpc.dashboard.getStats.queryOptions(),
  );

  if (isLoading) {
    return <StatsCardsLoading />;
  }

  if (!stats) {
    return null;
  }

  const cards = [
    {
      title: "Total Workflows",
      value: stats.totalWorkflows,
      description: `${stats.publishedWorkflows} published, ${stats.draftWorkflows} drafts`,
      icon: FileTextIcon,
      iconColor: "text-blue-500",
      bgColor: "bg-blue-500/10",
      borderColor: "hover:border-blue-500/30",
      gradientFrom: "from-blue-500/20",
      gradientTo: "to-blue-500/5",
    },
    {
      title: "Total Executions",
      value: stats.totalExecutions,
      description: "All time workflow runs",
      icon: PlayCircleIcon,
      iconColor: "text-purple-500",
      bgColor: "bg-purple-500/10",
      borderColor: "hover:border-purple-500/30",
      gradientFrom: "from-purple-500/20",
      gradientTo: "to-purple-500/5",
    },
    {
      title: "Successful Runs",
      value: stats.successfulExecutions,
      description: `${stats.successRate}% success rate`,
      icon: CheckCircle2Icon,
      iconColor: "text-green-500",
      bgColor: "bg-green-500/10",
      borderColor: "hover:border-green-500/30",
      gradientFrom: "from-green-500/20",
      gradientTo: "to-green-500/5",
      trend:
        stats.successRate >= 80
          ? "up"
          : stats.successRate >= 50
            ? "neutral"
            : "down",
    },
    {
      title: "Failed Runs",
      value: stats.failedExecutions,
      description:
        stats.failedExecutions > 0 ? "Needs attention" : "All systems go!",
      icon: XCircleIcon,
      iconColor: "text-red-500",
      bgColor: "bg-red-500/10",
      borderColor: "hover:border-red-500/30",
      gradientFrom: "from-red-500/20",
      gradientTo: "to-red-500/5",
      trend: stats.failedExecutions === 0 ? "up" : "down",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 min-w-0">
      {cards.map((card, index) => (
        <Card
          key={card.title}
          className={cn(
            "relative overflow-hidden transition-all duration-300 hover:shadow-lg cursor-default group min-w-0",
            card.borderColor,
          )}
          style={{
            animationDelay: `${index * 100}ms`,
          }}
        >
          {/* Gradient background */}
          <div
            className={cn(
              "absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity duration-300",
              card.gradientFrom,
              card.gradientTo,
            )}
          />

          {/* Corner decoration */}
          <div
            className={cn(
              "absolute -top-12 -right-12 w-24 h-24 rounded-full blur-2xl opacity-0 group-hover:opacity-50 transition-opacity duration-300",
              card.bgColor,
            )}
          />

          <CardHeader className="relative flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {card.title}
            </CardTitle>
            <div
              className={cn(
                "p-2.5 rounded-xl transition-transform duration-300 group-hover:scale-110",
                card.bgColor,
              )}
            >
              <card.icon className={cn("h-4 w-4", card.iconColor)} />
            </div>
          </CardHeader>
          <CardContent className="relative">
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold tracking-tight">
                {card.value.toLocaleString()}
              </span>
              {card.trend && (
                <span
                  className={cn(
                    "flex items-center text-xs font-medium",
                    card.trend === "up" && "text-green-500",
                    card.trend === "down" && "text-red-500",
                  )}
                >
                  {card.trend === "up" ? (
                    <TrendingUpIcon className="h-3 w-3 mr-0.5" />
                  ) : card.trend === "down" ? (
                    <TrendingDownIcon className="h-3 w-3 mr-0.5" />
                  ) : null}
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {card.description}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export const StatsCardsLoading = () => {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {[...Array(4)].map((_, i) => (
        <Card key={i} className="relative overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-10 w-10 rounded-xl" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-9 w-20 mb-2" />
            <Skeleton className="h-3 w-32" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default StatsCards;
