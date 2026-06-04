import { ListFilterIcon, LucideProps } from "lucide-react";
import { TaskType, TaskTypesParams } from "../../types";

export const LimitResults = {
  type: TaskType.LIMIT_RESULTS,
  label: "Limit Results",
  icon: (props: LucideProps) => (
    <ListFilterIcon className="stroke-purple-400" {...props} />
  ),
  isEntryPoint: false,
  inputs: [
    {
      name: "data",
      type: TaskTypesParams.STRING,
      helperText: "JSON array to trim",
      required: true,
    },
    {
      name: "limit",
      type: TaskTypesParams.STRING,
      helperText: "How many items to keep (e.g., 3, 5, 10)",
      required: true,
    },
  ] as const,
  outputs: [
    {
      name: "finalData",
      type: TaskTypesParams.STRING,
      helperText: "JSON array limited to the requested size",
    },
  ] as const,
};
