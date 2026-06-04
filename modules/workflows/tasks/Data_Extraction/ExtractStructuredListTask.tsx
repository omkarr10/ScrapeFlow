import { LucideProps, ListIcon } from "lucide-react";
import { TaskType, TaskTypesParams } from "../../types";

export const ExtractStructuredListTask = {
  type: TaskType.EXTRACT_STRUCTURED_LIST,
  label: "Extract structured list",
  icon: (props: LucideProps) => (
    <ListIcon className="stroke-lime-400" {...props} />
  ),
  isEntryPoint: false,
  inputs: [
    {
      name: "Html",
      type: TaskTypesParams.STRING,
      required: true,
    },
    {
      name: "Container Selector",
      type: TaskTypesParams.STRING,
      required: true,
      helperText:
        "CSS selector for each item container (e.g., '.product-card')",
    },
    {
      name: "Fields",
      type: TaskTypesParams.EXTRACTION_FIELDS,
      required: true,
      helperText: "Define fields to extract from each item",
      defaultValue: [
        { key: "title", selector: ".title", type: "text" },
        { key: "url", selector: "a", type: "attribute", attribute: "href" },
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
