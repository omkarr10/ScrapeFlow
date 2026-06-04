"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { useTRPC } from "@/trpc/client";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { PlayCircleIcon } from "lucide-react";

/* ---------------- Chart config ---------------- */

const chartConfig = {
  completed: {
    label: "Completed",
    color: "hsl(142, 76%, 36%)",
  },
  failed: {
    label: "Failed",
    color: "hsl(0, 84%, 60%)",
  },
} satisfies ChartConfig;

/* ---------------- Main Component ---------------- */

export const ExecutionChart = () => {
  const [days, setDays] = useState(7);
  const trpc = useTRPC();

  const { data: chartData, isLoading } = useQuery(
    trpc.dashboard.getExecutionChart.queryOptions({ days }),
  );

  /* ---------- Loading ---------- */
  if (isLoading) {
    return <ExecutionChartLoading />;
  }

  /* ---------- Empty / No executions ---------- */
  const hasData =
    chartData &&
    chartData.some((d) => d.completed > 0 || d.failed > 0 || d.pending > 0);

  if (!hasData) {
    return <ExecutionChartEmpty days={days} />;
  }

  /* ---------- Format data ---------- */
  const formattedData = chartData!.map((item) => ({
    ...item,
    date: new Date(item.date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    }),
  }));

  /* ---------- Chart ---------- */
  return (
    <Card className="min-w-0 overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between">
        <div className="min-w-0">
          <CardTitle>Execution History</CardTitle>
          <CardDescription>
            Workflow executions over the last {days} days
          </CardDescription>
        </div>

        <Select
          value={days.toString()}
          onValueChange={(value) => setDays(parseInt(value))}
        >
          <SelectTrigger className="w-[120px] flex-shrink-0">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7">Last 7 days</SelectItem>
            <SelectItem value="14">Last 14 days</SelectItem>
            <SelectItem value="30">Last 30 days</SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>

      <CardContent className="h-full overflow-hidden">
        <ChartContainer config={chartConfig} className="w-full">
          <BarChart data={formattedData} accessibilityLayer>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
            />
            <YAxis tickLine={false} axisLine={false} tickMargin={10} />
            <ChartTooltip content={<ChartTooltipContent />} />

            <Bar
              dataKey="completed"
              stackId="a"
              fill="var(--color-completed)"
              fillOpacity={0.6}
            />
            <Bar dataKey="failed" stackId="a" fill="var(--color-failed)" />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
};

const ExecutionChartEmpty = ({ days }: { days: number }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Execution History</CardTitle>
        <CardDescription>No executions in the last {days} days</CardDescription>
      </CardHeader>

      <CardContent className="h-full">
        <div className="flex flex-col items-center justify-center py-8 text-center h-full">
          <PlayCircleIcon className="h-12 w-12 text-muted-foreground/50 mb-4" />
          <p className="text-sm text-muted-foreground">No executions yet</p>
          <p className="text-xs text-muted-foreground">
            Run a workflow to see execution history
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export const ExecutionChartLoading = () => {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-4 w-60" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-[300px] w-full" />
      </CardContent>
    </Card>
  );
};

export default ExecutionChart;
