import { ArrowDownIcon, LucideProps } from "lucide-react";
import { TaskType, TaskTypesParams } from "../../types";

export const InfiniteScroll = {
  type: TaskType.INFINITE_SCROLL,
  label: "Infinite Scroll",
  icon: (props: LucideProps) => (
    <ArrowDownIcon className="stroke-blue-400" {...props} />
  ),
  isEntryPoint: false,
  inputs: [
    {
      name: "Web page",
      type: TaskTypesParams.BROWSER_INSTANCE,
      required: true,
    },
    {
      name: "Max Scrolls",
      type: TaskTypesParams.STRING,
      helperText: "Number of times to scroll (default: 10)",
      required: false,
      hideHandler: true,
    },
  ] as const,
  outputs: [
    {
      name: "Web page",
      type: TaskTypesParams.BROWSER_INSTANCE,
    },
  ] as const,
};
