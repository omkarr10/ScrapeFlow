"use client";

import { StatsCards } from "../components/stats-cards";
import { ExecutionChart } from "../components/execution-chart";
import { RecentExecutions } from "../components/recent-executions";
import { WorkflowsOverview } from "../components/workflows-overview";
import { QuickActionsCard } from "../components/quick-action-cards";
import { TemplatesSpotlight } from "../components/templates-spotlight";

import LoadingState from "@/components/loading-state";
import ErrorState from "@/components/error-state";
import { SystemHealth } from "../components/system-health";
import { ActivityFeed } from "../components/activity-feed";

export const DashboardView = () => {
  return (
    <div className="flex-1 flex flex-col gap-6 min-w-0 overflow-hidden">
      {/* Stats Section */}
      <StatsCards />

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-12 min-w-0">
        {/* Left Column - Charts */}
        <div className="lg:col-span-8 flex flex-col gap-6 min-w-0">
          <ExecutionChart />
          <WorkflowsOverview />
          <TemplatesSpotlight />
        </div>

        {/* Right Column - Activity & Quick Actions */}
        <div className="lg:col-span-4 flex flex-col gap-6 min-w-0">
          <SystemHealth />
          <RecentExecutions />
          <QuickActionsCard />
        </div>
      </div>

      {/* Activity Feed at Bottom */}
      <ActivityFeed />
    </div>
  );
};

export default DashboardView;

export const DashboardViewLoading = () => {
  return (
    <LoadingState
      title="Loading Dashboard"
      description="This may take few seconds"
    />
  );
};

export const DashboardViewError = () => {
  return (
    <ErrorState
      title="Error loading Dashboard"
      description="Something went wrong"
    />
  );
};
