import { GlobeIcon, LucideProps } from "lucide-react";
import { TaskType, TaskTypesParams } from "../../types";

export const LaunchBrowserTask = {
  type: TaskType.LAUNCH_BROWSER,
  label: "Launch broswer",
  icon: (props: LucideProps) => (
    <GlobeIcon className="stroke-blue-400" {...props} />
  ),
  isEntryPoint: false,
  inputs: [
    {
      name: "Website Url",
      type: TaskTypesParams.STRING,
      helperText: "eg: https://www.google.com",
      required: true,
      hideHandler: true,
    },
    {
      name: "Session",
      type: TaskTypesParams.SESSION_PARAM,
      helperText: "Connect a Session task to use cookies (Optional)",
      required: false,
      hideHandler: false,
      hideInput: true,
    },
  ] as const,
  outputs: [
    {
      name: "Web page",
      type: TaskTypesParams.BROWSER_INSTANCE,
    },
  ] as const,
};
