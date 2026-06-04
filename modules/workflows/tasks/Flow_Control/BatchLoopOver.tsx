import { LucideProps, LayersIcon } from "lucide-react";
import { TaskType, TaskTypesParams } from "../../types";

export const BatchLoopOverTask = {
  type: TaskType.BATCH_LOOP_OVER,
  label: "Batch Loop Over",
  icon: (props: LucideProps) => (
    <LayersIcon className="stroke-orange-400" {...props} />
  ),
  isEntryPoint: false,
  inputs: [
    {
      name: "Source Data (JSON)",
      type: TaskTypesParams.STRING,
      helperText: "JSON array from Extract Structured List containing URLs",
      required: true,
    },
    {
      name: "URL Field Name",
      type: TaskTypesParams.STRING,
      helperText: "Name of the field containing URLs (e.g., 'url', 'link')",
      required: true,
      defaultValue: "url",
    },
    {
      name: "Fields",
      type: TaskTypesParams.EXTRACTION_FIELDS,
      required: true,
      helperText: "Define fields to extract from each visited page",
      defaultValue: [
        { key: "title", selector: "h1", type: "text" },
        { key: "content", selector: ".content", type: "text" },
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
