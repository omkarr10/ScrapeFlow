"use client";
import React, { useEffect } from "react";

import { PanelLeftCloseIcon, PanelLeftIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import Link from "next/link";
import { useSidebar } from "@/components/ui/sidebar";
import { WorkflowGetOne } from "@/modules/workflows/types";
import UnpublishWorkflowButton from "./unpublish-workflow-btn";
import { useWorkflowEditor } from "../workflow-editor-context";
import ExecuteWorkflowButton from "./execute-workflow-btn";
import PublishWorkflowButton from "./publish-workflow-btn";
import SaveWorkflowButton from "./save-workflow-btn";
import ShareWorkflowButton from "./share-workflow-btn";
import { ThemeSwitcher } from "@/components/theme-switcher";

interface Props {
  workflow: WorkflowGetOne | null;
}

const WorkflowEditorHeader = ({ workflow }: Props) => {
  const { state, toggleSidebar, isMobile } = useSidebar();
  const { isDirty } = useWorkflowEditor();

  const isPublished = workflow?.status === "published";

  // Warn on page leave if dirty
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
        e.returnValue =
          "You have unsaved changes. Are you sure you want to leave?";
        return e.returnValue;
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  return (
    <header className="flex px-2 sm:px-4 items-center py-2 sm:py-3 border-b bg-background justify-between dark:bg-background/30 min-w-0 overflow-hidden">
      <div className="flex gap-x-2 sm:gap-x-4 items-center min-w-0 overflow-hidden">
        <Button
          className="size-8 sm:size-9 shrink-0"
          variant="outline"
          onClick={toggleSidebar}
        >
          {state === "collapsed" || isMobile ? (
            <PanelLeftIcon className="size-4" />
          ) : (
            <PanelLeftCloseIcon className="size-4" />
          )}
        </Button>
        <Breadcrumb className="min-w-0 overflow-hidden">
          <BreadcrumbList className="flex-nowrap">
            {/* Home - visible on all screens, text only */}
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link
                  href="/home"
                  className="text-muted-foreground hover:text-primary text-sm sm:text-base"
                >
                  Home
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>

            <BreadcrumbSeparator />

            {/* Workflows - hidden on mobile */}
            <BreadcrumbItem className="hidden md:inline-flex">
              <BreadcrumbLink asChild>
                <Link
                  href="/workflows"
                  className="text-muted-foreground hover:text-primary text-sm sm:text-base"
                >
                  Workflows
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>

            <BreadcrumbSeparator className="hidden md:inline-flex" />

            {/* Current workflow */}
            <BreadcrumbItem className="min-w-0">
              <BreadcrumbLink className="text-primary font-medium" asChild>
                <p className="font-medium text-sm sm:text-base truncate">
                  Editor
                </p>
              </BreadcrumbLink>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <div className="flex gap-1.5 sm:gap-3 items-center shrink-0">
        {workflow && (
          <>
            {!isPublished && <SaveWorkflowButton workflowId={workflow.id} />}
            <ExecuteWorkflowButton workflowId={workflow.id} />
          </>
        )}
        <ThemeSwitcher />
      </div>
    </header>
  );
};

export default WorkflowEditorHeader;
