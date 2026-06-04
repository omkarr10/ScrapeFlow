import React, { useEffect, useState } from "react";
import {
  ExecutionPhaseStatus,
  WorkflowGetExecution,
  WorkflowGetOne,
} from "../../../types";
import WorkflowExecutorHeader from "./workflow-executor-header";
import ExecutionViewer from "./execution-viewer";
import { SidebarProvider } from "@/components/ui/sidebar";
import WorkflowExecutorSidebar from "./workflow-execution-sidebar";

interface Props {
  workflowExecution: WorkflowGetExecution;
  workflowData: WorkflowGetOne;
  executionId: string;
}

const WorkflowExecutor = ({
  workflowExecution,
  workflowData,
  executionId,
}: Props) => {
  const [selectedPhaseId, setSelectedPhaseId] = useState<string | null>(null);

  useEffect(() => {
    if (!workflowExecution.phases || workflowExecution.phases.length === 0) {
      return;
    }

    // Priority 1: Running phase (highest - active execution)
    const runningPhase = workflowExecution.phases.find(
      (phase) => phase.status === ExecutionPhaseStatus.RUNNING,
    );

    if (runningPhase) {
      setSelectedPhaseId(runningPhase.id);
      return;
    }

    // Priority 2: Failed phase (show errors immediately - BEFORE completed)
    const failedPhase = workflowExecution.phases.find(
      (phase) => phase.status === ExecutionPhaseStatus.FAILED,
    );

    if (failedPhase) {
      setSelectedPhaseId(failedPhase.id);
      return;
    }

    // Priority 3: Last completed phase (only if nothing failed)
    const completedPhases = workflowExecution.phases.filter(
      (phase) => phase.status === ExecutionPhaseStatus.COMPLETED,
    );

    if (completedPhases.length > 0) {
      const lastCompleted = completedPhases[completedPhases.length - 1];
      setSelectedPhaseId(lastCompleted.id);
      return;
    }

    // Priority 4: Pending phase
    const pendingPhase = workflowExecution.phases.find(
      (phase) => phase.status === ExecutionPhaseStatus.PENDING,
    );

    if (pendingPhase) {
      setSelectedPhaseId(pendingPhase.id);
      return;
    }

    // Fallback: First phase
    setSelectedPhaseId(workflowExecution.phases[0].id);
  }, [workflowExecution]);

  return (
    <SidebarProvider>
      <div className="flex h-full w-full overflow-hidden bg-accent">
        <WorkflowExecutorSidebar
          selectedPhaseId={selectedPhaseId}
          setSelectedPhaseId={setSelectedPhaseId}
          initialData={workflowExecution}
        />

        <div className="flex flex-1 flex-col overflow-hidden min-w-0">
          <WorkflowExecutorHeader
            workflowData={workflowData}
            executionId={executionId}
          />

          <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar">
            <ExecutionViewer
              workflowExecution={workflowExecution}
              selectedPhaseId={selectedPhaseId}
            />
          </div>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default WorkflowExecutor;
