"use client";

import React from "react";
import {
  HistoryIcon,
  CheckCircle2Icon,
  LoaderIcon,
  Undo2Icon,
  Redo2Icon,
  CircleDotIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { WorkflowGetOne } from "@/modules/workflows/types";
import AIWorkflowGeneratorDialog from "./ai-workflow-generator-dialog";
import { useWorkflowEditor } from "../workflow-editor-context";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface Props {
  workflow: WorkflowGetOne | null;
}

const WorkflowEditorFooter = ({ workflow }: Props) => {
  const { status, isDirty, canUndo, canRedo, triggerUndo, triggerRedo } =
    useWorkflowEditor();

  const isPublished = workflow?.status === "published";

  // Status indicator
  const StatusIndicator = () => {
    if (status === "saving") {
      return (
        <div className="flex items-center gap-1.5 text-muted-foreground text-sm">
          <LoaderIcon className="size-4 animate-spin" />
          <span>Saving...</span>
        </div>
      );
    }
    if (status === "running") {
      return (
        <div className="flex items-center gap-1.5 text-blue-500 text-sm">
          <LoaderIcon className="size-4 animate-spin" />
          <span>Running...</span>
        </div>
      );
    }
    if (status === "publishing") {
      return (
        <div className="flex items-center gap-1.5 text-blue-500 text-sm">
          <LoaderIcon className="size-4 animate-spin" />
          <span>Publishing...</span>
        </div>
      );
    }
    if (isDirty) {
      return (
        <div className="flex items-center gap-1.5 text-amber-500 text-sm">
          <CircleDotIcon className="size-4" />
          <span>Unsaved changes</span>
        </div>
      );
    }
    if (isPublished) {
      return (
        <div className="flex items-center gap-1.5 text-green-500 text-sm">
          <CheckCircle2Icon className="size-4" />
          <span>Published</span>
        </div>
      );
    }
    return (
      <div className="flex items-center gap-1.5 text-muted-foreground text-sm">
        <CheckCircle2Icon className="size-4" />
        <span>Saved</span>
      </div>
    );
  };

  if (!workflow) return null;

  return (
    <footer className="flex px-2 sm:px-4 items-center py-1.5 sm:py-2 border-t bg-background justify-between dark:bg-background/30 min-w-0 overflow-hidden">
      {/* Left side - Status and Undo/Redo */}
      <div className="flex gap-1.5 sm:gap-2 items-center min-w-0">
        {/* Status Indicator */}
        <StatusIndicator />

        <div className="w-px h-5 bg-border mx-0.5 sm:mx-1 hidden sm:block" />

        {/* Undo/Redo buttons */}
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={triggerUndo}
                disabled={!canUndo || isPublished}
                className="h-7 sm:h-8 w-7 sm:w-auto px-1.5 sm:px-2"
              >
                <Undo2Icon className="size-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Undo (Ctrl+Z)</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={triggerRedo}
                disabled={!canRedo || isPublished}
                className="h-7 sm:h-8 w-7 sm:w-auto px-1.5 sm:px-2"
              >
                <Redo2Icon className="size-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Redo (Ctrl+Y)</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <div className="w-px h-5 bg-border mx-0.5 sm:mx-1 hidden sm:block" />

        <span className="text-sm font-medium truncate max-w-[100px] lg:max-w-[200px] hidden lg:inline">
          {workflow.name}
        </span>
      </div>

      {/* Right side - AI Generator and Executions */}
      <div className="flex gap-1.5 sm:gap-2 items-center shrink-0">
        <AIWorkflowGeneratorDialog workflowId={workflow.id} />

        <Link href={`/workflow/runs/${workflow.id}`}>
          <Button variant="ghost" size="sm" className="h-7 sm:h-8 gap-1">
            <HistoryIcon className="size-4" />
            <span className="hidden lg:inline">Executions</span>
          </Button>
        </Link>
      </div>
    </footer>
  );
};

export default WorkflowEditorFooter;
