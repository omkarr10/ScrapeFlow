"use client";

import ErrorState from "@/components/error-state";
import LoadingState from "@/components/loading-state";
import { useTRPC } from "@/trpc/client";
import { useSuspenseQuery } from "@tanstack/react-query";
import WorkflowHistory from "../components/history-page/workflow-history";
import { useWorkflowsFilters } from "../../hooks/use-workflows-filter";

interface Props {
  workflowId: string;
}

const WorkflowIdExecutionHistoryView = ({ workflowId }: Props) => {
  const trpc = useTRPC();
  const [filters, setFilters] = useWorkflowsFilters();
  const { data: workflowHistoryData } = useSuspenseQuery(
    trpc.workflows.getExecutionHistory.queryOptions({ workflowId, ...filters }),
  );

  const { data: workflowData } = useSuspenseQuery(
    trpc.workflows.getOne.queryOptions({ id: workflowId }),
  );
  return (
    <div className="h-full w-full bg-accent">
      <WorkflowHistory
        workflowHistoryData={workflowHistoryData}
        workflowData={workflowData}
        filters={filters}
        setFilters={setFilters}
      />
    </div>
  );
};

export default WorkflowIdExecutionHistoryView;

export const WorkflowIdExecutionHistoryLoading = () => {
  return (
    <LoadingState
      title="Loading Workflow Execution History"
      description="This may take few seconds"
    />
  );
};
export const WorkflowIdExecutionHistoryError = () => {
  return (
    <ErrorState
      title="Error loading Workflow Execution History"
      description="Something went wrong"
    />
  );
};
