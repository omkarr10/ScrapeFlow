import { FileJsonIcon, LucideProps, TextIcon } from "lucide-react";
import { TaskType, TaskTypesParams } from "../../types";

export const ExtractStructuredObjectTask = {
  type: TaskType.EXTRACT_STRUCTURED_OBJECT,
  label: "Extract structured object",
  icon: (props: LucideProps) => (
    <FileJsonIcon className="stroke-lime-400" {...props} />
  ),
  isEntryPoint: false,
  inputs: [
    {
      name: "Html",
      type: TaskTypesParams.STRING,
      required: true,
    },
    {
      name: "Fields",
      type: TaskTypesParams.EXTRACTION_FIELDS,
      required: true,
      helperText: "Define fields to extract",
      defaultValue: [
        { key: "title", selector: "h1", type: "text" },
        { key: "description", selector: "p", type: "text" },
      ],
    },
  ] as const,
  outputs: [
    {
      name: "Extracted Data",
      type: TaskTypesParams.STRING,
    },
  ] as const,
};
