import { Edit3Icon, LucideProps } from "lucide-react";
import { TaskType, TaskTypesParams } from "../../types";

export const FillInput = {
  type: TaskType.FILL_INPUT,
  label: "Fill input",
  icon: (props: LucideProps) => (
    <Edit3Icon className="stroke-blue-400" {...props} />
  ),
  isEntryPoint: false,
  inputs: [
    {
      name: "Web page",
      type: TaskTypesParams.BROWSER_INSTANCE,
      required: true,
    },
    {
      name: "Selector",
      type: TaskTypesParams.STRING,
      required: true,
    },
    {
      name: "Value",
      type: TaskTypesParams.STRING,
      required: true,
    },
  ] as const,
  outputs: [
    {
      name: "Web page",
      type: TaskTypesParams.BROWSER_INSTANCE,
    },
  ] as const,
};
