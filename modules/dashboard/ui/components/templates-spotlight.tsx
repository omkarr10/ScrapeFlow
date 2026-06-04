"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useTRPC } from "@/trpc/client";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRightIcon, LayoutTemplateIcon } from "lucide-react";
import Link from "next/link";
import TemplatesGallery from "@/modules/templates/ui/TemplatesGallery";

export const TemplatesSpotlight = () => {
  const trpc = useTRPC();
  const { data: templates } = useSuspenseQuery(
    trpc.templates.getMany.queryOptions(),
  );

  return (
    <Card className="min-w-0 overflow-hidden">
      {/* Header (same structure as workflows) */}
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <div className="flex items-center gap-2 min-w-0">
          <div className="p-1.5 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 flex-shrink-0">
            <LayoutTemplateIcon className="h-4 w-4 text-primary" />
          </div>
          <div>
            <CardTitle className="text-base">Templates</CardTitle>
            <CardDescription className="text-xs">
              Ready-to-use scrapers you can run instantly
            </CardDescription>
          </div>
        </div>

        <Button size="sm" variant="outline" className="gap-1.5 group" asChild>
          <Link href="/templates">
            View all
            <ArrowRightIcon className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </Button>
      </CardHeader>

      {/* Content */}
      <CardContent className="pt-0">
        {templates.length > 0 ? (
          <TemplatesGallery templates={templates} />
        ) : (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="p-4 rounded-full bg-muted/50 mb-4">
              <LayoutTemplateIcon className="h-8 w-8 text-muted-foreground/50" />
            </div>
            <p className="text-sm font-medium text-muted-foreground">
              No templates yet
            </p>
            <p className="text-xs text-muted-foreground mb-4">
              Try creating or importing one
            </p>
            <Button size="sm" asChild>
              <Link href="/templates">
                Browse Templates
              </Link>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};