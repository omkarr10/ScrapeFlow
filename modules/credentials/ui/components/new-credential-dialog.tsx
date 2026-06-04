import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CredentialForm } from "./credential-form";

interface NewCredentialsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const NewCredentialDialog = ({
  open,
  onOpenChange,
}: NewCredentialsDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New Credential</DialogTitle>
          <DialogDescription>
            Create a new credential to keep your integrations secure.
          </DialogDescription>
        </DialogHeader>
        <CredentialForm
          onSuccess={() => onOpenChange(false)}
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
};

