import { LucideProps, TextIcon } from "lucide-react";
import { TaskType, TaskTypesParams } from "../../types";

export const ExtractTextFromElement = {
  type: TaskType.EXTRACT_TEXT_FROM_ELEMENT,
  label: "Extract text from element",
  icon: (props: LucideProps) => (
    <TextIcon className="stroke-lime-400" {...props} />
  ),
  isEntryPoint: false,
  inputs: [
    {
      name: "Html",
      type: TaskTypesParams.STRING,
      required: true,
    },
    {
      name: "Selector",
      type: TaskTypesParams.STRING,
      required: true,
    },
  ] as const,
  outputs: [
    {
      name: "Extracted text",
      type: TaskTypesParams.STRING,
    },
  ] as const,
};
