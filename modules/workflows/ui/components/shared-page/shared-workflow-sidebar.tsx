"use client";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
} from "@/components/ui/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import React, { useState, useEffect, useMemo } from "react";
import Logo from "@/components/Logo";
import { Separator } from "@/components/ui/separator";

interface WorkflowDetails {
  name: string;
  description: string | null;
  createdAt: Date;
  nodeCount: number;
}

interface Props {
  workflow: WorkflowDetails | null;
}

const SharedWorkflowSidebar = ({ workflow }: Props) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Format date only on client to avoid hydration mismatch
  const formattedDate = useMemo(() => {
    if (!mounted || !workflow) return "";
    return new Date(workflow.createdAt).toLocaleDateString();
  }, [mounted, workflow]);

  return (
    <Sidebar className="select-none">
      <SidebarHeader className="text-sidebar-accent-foreground py-4 bg-sidebar">
        <div className="flex justify-center">
          <Logo href="/" />
        </div>
      </SidebarHeader>

      <Separator />

      <SidebarContent className="bg-sidebar no-scrollbar">
        <SidebarGroup>
          <SidebarGroupContent className="p-4">
            {workflow ? (
              <div className="flex flex-col gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">
                      Workflow Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                        Name
                      </p>
                      <p className="text-sm mt-1">{workflow.name}</p>
                    </div>
                    {workflow.description && (
                      <div>
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                          Description
                        </p>
                        <p className="text-sm mt-1">{workflow.description}</p>
                      </div>
                    )}
                    <div>
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                        Tasks
                      </p>
                      <p className="text-sm mt-1">
                        {workflow.nodeCount}{" "}
                        {workflow.nodeCount === 1 ? "task" : "tasks"}
                      </p>
                    </div>
                    {mounted && (
                      <div>
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                          Created
                        </p>
                        <p className="text-sm mt-1">{formattedDate}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    Save this workflow to your account to edit and run it. Your
                    copy will be independent from the original.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="h-6 w-32 bg-muted-foreground/20 rounded animate-pulse" />
                <div className="h-4 w-24 bg-muted-foreground/20 rounded animate-pulse" />
              </div>
            )}
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
};

export default SharedWorkflowSidebar;
