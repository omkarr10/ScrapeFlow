import { LucideProps, SendIcon } from "lucide-react";
import { TaskType, TaskTypesParams } from "../../types";

export const DeliverViaWebhook = {
  type: TaskType.DELIVER_VIA_WEBHOOK,
  label: "Deliver via webhook",
  icon: (props: LucideProps) => (
    <SendIcon className="stroke-teal-400" {...props} />
  ),
  isEntryPoint: false,
  inputs: [
    {
      name: "Target URL",
      type: TaskTypesParams.STRING,
      required: true,
    },
    {
      name: "Body",
      type: TaskTypesParams.STRING,
      required: true,
    },
  ] as const,
  outputs: [
    {
      name: "Response",
      type: TaskTypesParams.STRING,
      hideHandler: true,
    },
  ] as const,
};
