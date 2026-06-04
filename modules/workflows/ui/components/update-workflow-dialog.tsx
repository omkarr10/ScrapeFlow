import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { WorkflowForm } from "./workflow-form";
import { useRouter } from "next/navigation";
import { WorkflowGetOne } from "../../types";

interface UpdateWorkflowDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialValues?: WorkflowGetOne;
}

export const UpdateWorkflowDialog = ({
  open,
  onOpenChange,
  initialValues,
}: UpdateWorkflowDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New Workflow</DialogTitle>
          <DialogDescription>
            Create a new workflow to automate your tasks.
          </DialogDescription>
        </DialogHeader>
        <WorkflowForm
          onSuccess={() => onOpenChange(false)}
          onCancel={() => onOpenChange(false)}
          initialValues={initialValues}
        />
      </DialogContent>
    </Dialog>
  );
};
