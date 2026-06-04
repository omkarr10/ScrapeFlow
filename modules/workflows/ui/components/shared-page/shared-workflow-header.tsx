"use client";

import React from "react";
import {
  HomeIcon,
  PanelLeftCloseIcon,
  PanelLeftIcon,
  Copy,
  LogIn,
} from "lucide-react";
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
import { ThemeSwitcher } from "@/components/theme-switcher";

interface Props {
  workflowName: string | null;
  isLoggedIn: boolean;
  isPending: boolean;
  onFork: () => void;
}

const SharedWorkflowHeader = ({
  workflowName,
  isLoggedIn,
  isPending,
  onFork,
}: Props) => {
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
            {/* Home icon - visible on mobile only */}
            <BreadcrumbItem className="sm:hidden">
              <BreadcrumbLink asChild>
                <Link
                  href="/"
                  className="text-muted-foreground hover:text-primary"
                >
                  <HomeIcon className="size-4" />
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>

            <BreadcrumbSeparator className="sm:hidden" />

            {/* Home - hidden on very small screens */}
            <BreadcrumbItem className="hidden lg:inline-flex">
              <BreadcrumbLink asChild>
                <Link
                  href="/"
                  className="text-muted-foreground hover:text-primary text-sm sm:text-base"
                >
                  Home
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>

            <BreadcrumbSeparator className="hidden lg:inline-flex" />

            {/* Shared indicator */}
            <BreadcrumbItem className="hidden md:inline-flex">
              <BreadcrumbLink className="text-muted-foreground text-sm sm:text-base">
                Shared
              </BreadcrumbLink>
            </BreadcrumbItem>

            <BreadcrumbSeparator className="hidden md:inline-flex" />

            {/* Current workflow */}
            <BreadcrumbItem className="min-w-0">
              <BreadcrumbLink className="text-primary font-medium" asChild>
                <p className="font-medium text-sm sm:text-base truncate max-w-[200px]">
                  {workflowName || "Loading..."}
                </p>
              </BreadcrumbLink>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <div className="flex gap-1.5 sm:gap-3 items-center shrink-0">
        {isLoggedIn ? (
          <Button
            onClick={onFork}
            disabled={isPending}
            size="sm"
            className="gap-1 h-8 px-2 sm:px-3"
          >
            <Copy className="size-4" />
            <span className="hidden lg:inline">
              {isPending ? "Saving..." : "Save to My Workflows"}
            </span>
            <span className="lg:hidden">{isPending ? "..." : "Save"}</span>
          </Button>
        ) : (
          <Button onClick={onFork} size="sm" className="gap-1 h-8 px-2 sm:px-3">
            <LogIn className="size-4" />
            <span className="hidden sm:inline">Sign in to Save</span>
            <span className="sm:hidden">Sign in</span>
          </Button>
        )}
        <ThemeSwitcher />
      </div>
    </header>
  );
};

export default SharedWorkflowHeader;
