"use client";

import { useTRPC } from "@/trpc/client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { workflowScheduleSchema } from "../../schema";
import { WorkflowGetOne } from "../../types";
import { useState } from "react";
import cronstrue from "cronstrue";
import { TrashIcon } from "lucide-react";
import { useConfirm } from "@/components/use-confirm";
import { cn } from "@/lib/utils";
import { CronExpressionParser } from "cron-parser";

interface ScheduleWorkflowFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
  initialValues?: WorkflowGetOne;
}

export const ScheduleWorkflowForm = ({
  onSuccess,
  onCancel,
  initialValues,
}: ScheduleWorkflowFormProps) => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const [cronDescription, setCronDescription] = useState<string>("");
  const [nextRunTime, setNextRunTime] = useState<string>("");

  // Use the existing update mutation
  const updateWorkflow = useMutation(
    trpc.workflows.update.mutationOptions({
      onSuccess: async (data) => {
        await queryClient.invalidateQueries(
          trpc.workflows.getMany.queryOptions({})
        );
        if (initialValues?.id) {
          await queryClient.invalidateQueries(
            trpc.workflows.getOne.queryOptions({ id: initialValues.id })
          );
        }
        toast.success("Schedule updated successfully!");
        onSuccess?.();
      },
      onError: (error) => {
        toast.error(error.message);
      },
    })
  );

  const [RemoveConfirmation, confirmRemove] = useConfirm(
    "Remove Schedule?",
    "This will remove the schedule from this workflow. The workflow will no longer run automatically.",
    {
      buttonText: "Remove",
      buttonVariant: "destructive",
    }
  );

  const form = useForm<z.infer<typeof workflowScheduleSchema>>({
    resolver: zodResolver(workflowScheduleSchema),
    defaultValues: {
      id: initialValues?.id ?? "",
      cron: initialValues?.cron ?? "",
    },
  });

  const isPending = updateWorkflow.isPending;
  const hasExistingSchedule = !!initialValues?.cron;

  // Parse cron expression on input change
  const handleCronChange = (value: string) => {
    if (!value) {
      setCronDescription("");
      setNextRunTime("");
      return;
    }

    try {
      const description = cronstrue.toString(value);
      setCronDescription(description);

      // Calculate next run time using CronExpressionParser
      const interval = CronExpressionParser.parse(value);
      const next = interval.next().toDate();
      setNextRunTime(next.toLocaleString());
    } catch (error) {
      setCronDescription("Invalid cron expression");
      setNextRunTime("");
    }
  };

  const onSubmit = (values: z.infer<typeof workflowScheduleSchema>) => {
    try {
      const interval = CronExpressionParser.parse(values.cron);
      const nextRunAt = interval.next().toDate();

      updateWorkflow.mutate({
        id: values.id,
        cron: values.cron,
        nextRunAt: nextRunAt,
      });
    } catch (error) {
      toast.error("Invalid cron expression");
    }
  };

  const handleRemoveSchedule = async () => {
    const ok = await confirmRemove();
    if (!ok || !initialValues?.id) return;

    updateWorkflow.mutate({
      id: initialValues.id,
      cron: null,
      nextRunAt: null,
    });
  };

  return (
    <>
      <RemoveConfirmation />
      <Form {...form}>
        <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
          <FormField
            name="cron"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Cron Expression</FormLabel>
                <FormControl>
                  <Input
                    placeholder="0 9 * * 1-5"
                    {...field}
                    onChange={(e) => {
                      field.onChange(e);
                      handleCronChange(e.target.value);
                    }}
                  />
                </FormControl>

                {/* Compact validation feedback */}
                {cronDescription && (
                  <div
                    className={cn(
                      "mt-2 p-3 rounded-md text-sm",
                      cronDescription === "Invalid cron expression"
                        ? "bg-red-50 text-red-900 border border-red-200"
                        : "bg-green-50 text-green-900 border border-green-200"
                    )}
                  >
                    <p className="font-medium">{cronDescription}</p>
                    {nextRunTime && (
                      <p className="text-xs mt-1 opacity-75">
                        Next run: {nextRunTime}
                      </p>
                    )}
                  </div>
                )}

  

                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex justify-between gap-2 pt-2">
            <div className="flex gap-2">
              {onCancel && (
                <Button
                  variant="outline"
                  disabled={isPending}
                  type="button"
                  onClick={() => onCancel()}
                >
                  Cancel
                </Button>
              )}
              {hasExistingSchedule && (
                <Button
                  variant="destructive"
                  disabled={isPending}
                  type="button"
                  onClick={handleRemoveSchedule}
                >
                  <TrashIcon size={16} />
                  Remove
                </Button>
              )}
            </div>
            <Button disabled={isPending} type="submit">
              {isPending
                ? "Saving..."
                : hasExistingSchedule
                ? "Update"
                : "Set Schedule"}
            </Button>
          </div>
        </form>
      </Form>
    </>
  );
};
