"use client";

import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { datesToDurationString } from "@/modules/workflows/lib/helper-functions";
import { WorkflowGetExecution } from "@/modules/workflows/types";
import {
  Activity,
  ChevronRight,
  CircleDashedIcon,
  ClockIcon,
  Loader2Icon,
} from "lucide-react";
import React from "react";
import ExecutionPhaseViewer from "./execution-phase-viewer";
import { Button } from "@/components/ui/button";
import LoadingState from "@/components/loading-state";
import EmptyState from "@/components/empty-state";

interface Props {
  workflowExecution: WorkflowGetExecution;
  selectedPhaseId: string | null;
}

const ExecutionViewer = ({ workflowExecution, selectedPhaseId }: Props) => {
  const selectedPhase = selectedPhaseId
    ? workflowExecution.phases.find((p) => p.id === selectedPhaseId)
    : null;

  if (!selectedPhase) {
    return (
      <EmptyState
        title="No Execution Phase Selected"
        description="Please select an execution phase to view its details."
      />
    );
  }

  const isRunning = selectedPhase.status === "RUNNING";

  return (
    <div className="flex flex-col h-full p-4 sm:p-8 py-4 text-accent-foreground bg-muted">
      <div className="flex flex-col">
        <div className="flex justify-between items-center">
          <div className="flex flex-col">
            <h1 className="text-lg sm:text-xl font-bold">
              {selectedPhase.name}
            </h1>
            <p className="text-xs text-muted-foreground">
              Phase ID: {selectedPhase.id}
            </p>
          </div>
          <Button>
            <div className="flex gap-1 items-center justify-center">
              <ClockIcon />
              <p>Duration</p>
            </div>
            <span>
              {datesToDurationString(
                selectedPhase.completedAt
                  ? new Date(selectedPhase.completedAt)
                  : null,
                selectedPhase.startedAt
                  ? new Date(selectedPhase.startedAt)
                  : null,
              )}
            </span>
          </Button>
        </div>
      </div>

      {isRunning && (
        <LoadingState
          title="Phase is running, please wait..."
          description="The execution phase is still in progress. Details will be available once it completes."
        />
      )}

      {!isRunning && selectedPhase && (
        <div className="flex flex-col py-4 container gap-4 overflow-auto bg-muted no-scrollbar">
          <ExecutionPhaseViewer selectedPhase={selectedPhase} />
        </div>
      )}
    </div>
  );
};

export default ExecutionViewer;
