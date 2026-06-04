import React from "react";
import { WorkflowGetOne } from "../../../types";
import WorkflowEditorCanvas from "./workflow-editor-canvas";

interface Props {
  workflow: WorkflowGetOne;
}

const WorkflowEditor = ({ workflow }: Props) => {
  return <WorkflowEditorCanvas workflow={workflow} />;
};

export default WorkflowEditor;
