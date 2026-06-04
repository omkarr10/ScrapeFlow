import { ArrowUpIcon, LucideProps } from "lucide-react";
import { TaskType, TaskTypesParams } from "../../types";

export const ScrollToElement = {
  type: TaskType.SCROLL_TO_ELEMENT,
  label: "Scroll to element",
  icon: (props: LucideProps) => (
    <ArrowUpIcon className="stroke-blue-400" {...props} />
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
  ] as const,
  outputs: [
    {
      name: "Web page",
      type: TaskTypesParams.BROWSER_INSTANCE,
    },
  ] as const,
};
