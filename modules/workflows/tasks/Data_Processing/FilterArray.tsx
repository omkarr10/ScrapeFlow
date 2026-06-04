import { FilterIcon, LucideProps } from "lucide-react";
import { TaskType, TaskTypesParams } from "../../types";

export const FilterArray = {
  type: TaskType.FILTER_ARRAY,
  label: "Filter Array",
  icon: (props: LucideProps) => (
    <FilterIcon className="stroke-purple-400" {...props} />
  ),
  isEntryPoint: false,
  inputs: [
    {
      name: "Array",
      type: TaskTypesParams.STRING,
      helperText: "JSON array to filter (from Extract to List)",
      required: true,
    },
    {
      name: "Conditions",
      type: TaskTypesParams.FILTER_CONDITIONS,
      helperText: "Define filter conditions",
      hideHandler: true,
      required: true,
      defaultValue: {
        logicOperator: "AND",
        conditions: [{ property: "", operator: "contains", value: "" }],
      },
    },
  ] as const,
  outputs: [
    {
      name: "Filtered Array",
      type: TaskTypesParams.STRING,
      helperText: "Filtered JSON array",
    },
  ] as const,
};
