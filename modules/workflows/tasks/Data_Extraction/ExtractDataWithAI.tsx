import { BrainIcon, LucideProps } from "lucide-react";
import { TaskType, TaskTypesParams } from "../../types";

export const ExtractDataWithAI = {
  type: TaskType.EXTRACT_DATA_WITH_AI,
  label: "Extract data with AI",
  icon: (props: LucideProps) => (
    <BrainIcon className="stroke-lime-400" {...props} />
  ),
  isEntryPoint: false,
  inputs: [
    {
      name: "Content",
      type: TaskTypesParams.STRING,
      required: true,
    },
    {
      name: "Parent Container Selector",
      type: TaskTypesParams.STRING,
      required: false,
      helperText:
        "Optional: CSS selector to trim HTML before sending to AI. Useful for large pages where only a section is relevant.",
    },
    {
      name: "Credentials",
      type: TaskTypesParams.CREDENTIAL,
      required: true,
      hideHandler: true,
    },
    {
      name: "Prompt",
      type: TaskTypesParams.STRING,
      required: true,
      variant: "textarea",
    },
  ] as const,
  outputs: [
    {
      name: "Extracted data",
      type: TaskTypesParams.STRING,
    },
  ] as const,
};
