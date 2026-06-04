import { WorkflowExecution, WorkflowGetOne } from "../../../types";
import { SidebarProvider } from "@/components/ui/sidebar";
import WorkflowHistoryHeader from "./workflow-history-header";
import WorkflowHistorySidebar from "./workflow-history-sidebar";
import WorkflowHistoryViewer from "./workflow-history-viewer";

interface Props {
  workflowHistoryData: WorkflowExecution;
  workflowData: WorkflowGetOne;
  filters: any;
  setFilters: (filters: any) => void;
}

const WorkflowHistory = ({
  workflowHistoryData,
  workflowData,
  filters,
  setFilters,
}: Props) => {
  return (
    <SidebarProvider>
      <div className="flex h-full w-full overflow-hidden bg-accent">
        <WorkflowHistorySidebar workflowData={workflowData} />
        <div className="flex flex-col flex-1 overflow-hidden min-w-0">
          <WorkflowHistoryHeader workflowData={workflowData} />
          <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar">
            <WorkflowHistoryViewer
              data={workflowHistoryData}
              filters={filters}
              setFilters={setFilters}
            />
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default WorkflowHistory;
