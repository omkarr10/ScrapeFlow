import { GlobeIcon, Link2Icon, LucideProps } from "lucide-react";
import { TaskType, TaskTypesParams } from "../../types";

export const NavigateToUrl = {
  type: TaskType.NAVIGATE_TO_URL,
  label: "Navigate to URL",
  icon: (props: LucideProps) => (
    <Link2Icon className="stroke-blue-400" {...props} />
  ),
  isEntryPoint: false,
  inputs: [
    {
      name: "Website Url",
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
