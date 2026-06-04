"use client";
import React from "react";

import {
  HomeIcon,
  PanelLeftCloseIcon,
  PanelLeftIcon,
  PencilRuler,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { WorkflowGetOne } from "../../../types";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import Link from "next/link";
import { useSidebar } from "@/components/ui/sidebar";
import { ThemeSwitcher } from "@/components/theme-switcher";

interface Props {
  workflowData: WorkflowGetOne;
  executionId: string;
}

const WorkflowExecutorHeader = ({ workflowData, executionId }: Props) => {
  const { state, toggleSidebar, isMobile } = useSidebar();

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
            <BreadcrumbItem className="hidden lg:inline-flex">
              <BreadcrumbLink asChild>
                <Link
                  href="/workflows"
                  className="text-muted-foreground hover:text-primary text-sm sm:text-base"
                >
                  Workflows
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>

            <BreadcrumbSeparator className="hidden lg:inline-flex" />

            {/* workflow editor - hidden on tablet */}
            <BreadcrumbItem className="hidden xl:inline-flex">
              <BreadcrumbLink asChild>
                <Link
                  href={`/workflow/editor/${workflowData.id}`}
                  className="text-muted-foreground hover:text-primary text-sm sm:text-base"
                >
                  Editor
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>

            <BreadcrumbSeparator className="hidden xl:inline-flex" />

            {/* All Executions - hidden on small mobile */}
            <BreadcrumbItem className="hidden md:inline-flex">
              <BreadcrumbLink asChild>
                <Link
                  href={`/workflow/runs/${workflowData.id}`}
                  className="text-muted-foreground hover:text-primary text-sm sm:text-base"
                >
                  All Executions
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>

            <BreadcrumbSeparator className="hidden md:inline-flex" />

            {/* Current page */}
            <BreadcrumbItem className="min-w-0">
              <BreadcrumbLink className="text-primary font-medium" asChild>
                <p className="font-medium text-sm sm:text-base truncate">
                  Execution Details
                </p>
              </BreadcrumbLink>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>
      <div className="flex gap-1.5 sm:gap-2 items-center shrink-0">
        <Link href={`/workflow/editor/${workflowData.id}`}>
          <Button variant="ghost" size="sm" className="gap-1.5">
            <PencilRuler className="size-4" />
            <span className="hidden lg:inline">Back to Editor</span>
          </Button>
        </Link>
        <ThemeSwitcher />
      </div>
    </header>
  );
};

export default WorkflowExecutorHeader;
