"use client";

import BreadcrumbHeader from "@/components/BreadcrumbHeader";
import { Button } from "@/components/ui/button";
import { useSidebar } from "@/components/ui/sidebar";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { PanelLeftCloseIcon, PanelLeftIcon } from "lucide-react";

const DashboardNavbar = () => {
  const { state, toggleSidebar, isMobile } = useSidebar();

  return (
    <>
      <nav className="flex px-4 items-center py-3 border-b bg-background justify-between dark:bg-background/30">
        <div className="flex gap-x-4 items-center">
          <Button className="size-9" variant="outline" onClick={toggleSidebar}>
            {state === "collapsed" || isMobile ? (
              <PanelLeftIcon className="size-4" />
            ) : (
              <PanelLeftCloseIcon className="size-4" />
            )}
          </Button>

          <BreadcrumbHeader />
        </div>

        <div className="flex items-center gap-2">
          <ThemeSwitcher />
        </div>
      </nav>
    </>
  );
};

export default DashboardNavbar;
