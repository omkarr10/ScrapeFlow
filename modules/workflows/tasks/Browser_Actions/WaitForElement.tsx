import { EyeIcon, LucideProps } from "lucide-react";
import { TaskType, TaskTypesParams } from "../../types";

export const WaitForElement = {
  type: TaskType.WAIT_FOR_ELEMENT,
  label: "Wait for element",
  icon: (props: LucideProps) => (
    <EyeIcon className="stroke-blue-400" {...props} />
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
      name: "Visibility",
      type: TaskTypesParams.SELECT,
      required: true,
      hideHandler: true,
      options: [
        { label: "Visible", value: "visible" },
        { label: "Hidden", value: "hidden" },
      ],
    },
  ] as const,
  outputs: [
    {
      name: "Web page",
      type: TaskTypesParams.BROWSER_INSTANCE,
    },
  ] as const,
};
