"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Check, Copy, Link2, Share2 } from "lucide-react";
import React, { useState } from "react";
import { useTRPC } from "@/trpc/client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

interface Props {
  workflowId: string;
  isPublic: boolean;
  shareToken: string | null;
}

const ShareWorkflowButton = ({ workflowId, isPublic, shareToken }: Props) => {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const toggleShare = useMutation(
    trpc.workflows.toggleShare.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries(
          trpc.workflows.getOne.queryOptions({ id: workflowId }),
        );
        toast.success(isPublic ? "Sharing disabled" : "Sharing enabled");
      },
      onError: (error) => {
        toast.error("Failed to update sharing: " + error.message);
      },
    }),
  );

  const handleToggle = (checked: boolean) => {
    toggleShare.mutate({
      workflowId,
      isPublic: checked,
    });
  };

  const shareUrl = shareToken
    ? `${typeof window !== "undefined" ? window.location.origin : ""}/workflow/shared/${shareToken}`
    : "";

  const handleCopy = async () => {
    if (!shareUrl) return;
    
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success("Link copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy link");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="p-2 sm:p-3 gap-1 border-2"
        >
          <Share2 className="size-4" />
          <span className="hidden lg:inline">Share</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Share Workflow</DialogTitle>
          <DialogDescription>
            Anyone with the link can view and save a copy of this workflow to their account.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-4 py-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="public-switch" className="flex items-center gap-2">
              <Link2 className="size-4" />
              Enable public link
            </Label>
            <Switch
              id="public-switch"
              checked={isPublic}
              onCheckedChange={handleToggle}
              disabled={toggleShare.isPending}
            />
          </div>

          {isPublic && shareToken && (
            <div className="flex items-center gap-2">
              <Input
                readOnly
                value={shareUrl}
                className="flex-1 text-sm"
              />
              <Button
                type="button"
                size="icon"
                variant="outline"
                onClick={handleCopy}
                className="shrink-0"
              >
                {copied ? (
                  <Check className="size-4 text-green-500" />
                ) : (
                  <Copy className="size-4" />
                )}
              </Button>
            </div>
          )}

          {!isPublic && (
            <p className="text-sm text-muted-foreground">
              Enable the public link to share this workflow with others.
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ShareWorkflowButton;
