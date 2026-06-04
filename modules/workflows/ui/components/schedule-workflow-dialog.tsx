import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useRouter } from "next/navigation";
import { WorkflowGetOne } from "../../types";
import { ScheduleWorkflowForm } from "./schedule-form";

interface ScheduleWorkflowDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialValues?: WorkflowGetOne;
}

export const ScheduleWorkflowDialog = ({
  open,
  onOpenChange,
  initialValues,
}: ScheduleWorkflowDialogProps) => {
  const router = useRouter();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New Workflow</DialogTitle>
          <DialogDescription>
            Create a new workflow to automate your tasks.
          </DialogDescription>
        </DialogHeader>
        <ScheduleWorkflowForm
          onSuccess={() => onOpenChange(false)}
          onCancel={() => onOpenChange(false)}
          initialValues={initialValues}
        />
      </DialogContent>
    </Dialog>
  );
};
