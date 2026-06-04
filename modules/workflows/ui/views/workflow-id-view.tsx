"use client";

import ErrorState from "@/components/error-state";
import LoadingState from "@/components/loading-state";
import { useTRPC } from "@/trpc/client";
import { useSuspenseQuery } from "@tanstack/react-query";
import React from "react";
import WorkflowEditor from "../components/editor-page/workflow-editor";
import WorkflowEditorSidebar from "../components/editor-page/workflow-editor-sidebar";
import WorkflowEditorHeader from "../components/editor-page/workflow-editor-header";
import WorkflowEditorFooter from "../components/editor-page/workflow-editor-footer";

interface Props {
  workflowId: string;
}

const WorkflowIdView = ({ workflowId }: Props) => {
  const trpc = useTRPC();
  const { data } = useSuspenseQuery(
    trpc.workflows.getOne.queryOptions({ id: workflowId }),
  );

  return (
    <div className="flex flex-col h-full w-full overflow-hidden bg-accent">
      <section className="flex flex-1 overflow-hidden min-w-0">
        <WorkflowEditorSidebar />
        <div className="flex flex-1 flex-col select-none min-w-0 overflow-hidden">
          <WorkflowEditorHeader workflow={data} />
          <div className="flex-1 overflow-hidden">
            <WorkflowEditor workflow={data} />
          </div>
          <WorkflowEditorFooter workflow={data} />
        </div>
      </section>
    </div>
  );
};

export default WorkflowIdView;

export const WorkflowIdLoading = () => (
  <div className="flex flex-col h-full w-full bg-muted overflow-hidden">
    <section className="flex flex-1 overflow-hidden min-w-0">
      <WorkflowEditorSidebar />
      <div className="flex flex-1 flex-col select-none min-w-0 overflow-hidden">
        <WorkflowEditorHeader workflow={null} />
        <div className="flex-1 flex items-center justify-center">
          <LoadingState
            title="Loading Workflow"
            description="This may take few seconds"
          />
        </div>
        <WorkflowEditorFooter workflow={null} />
      </div>
    </section>
  </div>
);

export const WorkflowIdError = () => {
  return (
    <div className="flex flex-col h-full w-full bg-muted overflow-hidden">
      <section className="flex flex-1 overflow-hidden min-w-0">
        <WorkflowEditorSidebar />
        <div className="flex flex-1 flex-col select-none min-w-0 overflow-hidden">
          <WorkflowEditorHeader workflow={null} />
          <div className="flex-1 flex items-center justify-center">
            <ErrorState
              title="Error loading Workflow"
              description="Something went wrong"
            />
          </div>
          <WorkflowEditorFooter workflow={null} />
        </div>
      </section>
    </div>
  );
};
