import { GitBranchIcon, LucideProps } from "lucide-react";
import { TaskType, TaskTypesParams } from "../../types";

export const IfCondition = {
  type: TaskType.IF_CONDITION,
  label: "If Condition",
  icon: (props: LucideProps) => (
    <GitBranchIcon className="stroke-orange-400" {...props} />
  ),
  isEntryPoint: false,
  inputs: [
    {
      name: "Data",
      type: TaskTypesParams.STRING,
      helperText:
        "Data to evaluate — boolean string (true/false) or JSON for condition mode",
      required: true,
    },
    {
      name: "Conditions",
      type: TaskTypesParams.FILTER_CONDITIONS,
      helperText:
        "Optional — if provided, evaluates Data against these conditions. If omitted, Data is treated as a boolean.",
      hideHandler: true,
      required: false,
      defaultValue: {
        logicOperator: "AND",
        conditions: [{ property: "", operator: "contains", value: "" }],
      },
    },
  ] as const,
  outputs: [
    {
      name: "True",
      type: TaskTypesParams.STRING,
    },
    {
      name: "False",
      type: TaskTypesParams.STRING,
    },
  ] as const,
};
