import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CredentialGetOne } from "../../types";
import { CredentialForm } from "./credential-form";

interface UpdateCredentialDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialValues?: CredentialGetOne;
}

export const UpdateCredentialDialog = ({
  open,
  onOpenChange,
  initialValues,
}: UpdateCredentialDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Update Credential</DialogTitle>
          <DialogDescription>
            Update an existing credential to keep your integrations secure.
          </DialogDescription>
        </DialogHeader>
        <CredentialForm
          onSuccess={() => onOpenChange(false)}
          onCancel={() => onOpenChange(false)}
          initialValues={initialValues}
        />
      </DialogContent>
    </Dialog>
  );
};
