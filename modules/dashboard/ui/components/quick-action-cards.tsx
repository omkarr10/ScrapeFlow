import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  PlusIcon,
  KeyIcon,
  ZapIcon,
  ArrowRightIcon,
  CommandIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

export const QuickActionsCard = () => {
  const actions = [
    {
      label: "New Workflow",
      description: "Build automation",
      icon: PlusIcon,
      href: "/workflows",
      gradient: "from-blue-500 to-cyan-500",
      bgHover: "hover:bg-blue-50 dark:hover:bg-blue-950/30",
    },
    {
      label: "Credentials",
      description: "Manage secrets",
      icon: KeyIcon,
      href: "/credentials",
      gradient: "from-amber-500 to-orange-500",
      bgHover: "hover:bg-amber-50 dark:hover:bg-amber-950/30",
    },
    {
      label: "All Workflows",
      description: "View & manage",
      icon: ZapIcon,
      href: "/workflows",
      gradient: "from-purple-500 to-pink-500",
      bgHover: "hover:bg-purple-50 dark:hover:bg-purple-950/30",
    },
  ];

  return (
    <Card className="min-w-0 overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2 min-w-0">
          <div className="p-1.5 rounded-lg bg-primary/10">
            <CommandIcon className="h-4 w-4 text-primary" />
          </div>
          <div>
            <CardTitle className="text-base">Quick Actions</CardTitle>
            <CardDescription className="text-xs">
              Common tasks and shortcuts
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="space-y-2">
          {actions.map((action) => (
            <Link
              key={action.label}
              href={action.href}
              className={cn(
                "flex items-center justify-between p-3 rounded-xl border transition-all group",
                action.bgHover,
              )}
            >
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "p-2 rounded-lg bg-gradient-to-br text-white",
                    action.gradient,
                  )}
                >
                  <action.icon className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-medium text-sm">{action.label}</p>
                  <p className="text-xs text-muted-foreground">
                    {action.description}
                  </p>
                </div>
              </div>
              <ArrowRightIcon className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-1" />
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
