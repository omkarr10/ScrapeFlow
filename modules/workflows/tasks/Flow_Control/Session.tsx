import { CookieIcon, LucideProps } from "lucide-react";
import { TaskType, TaskTypesParams } from "../../types";

export const SessionTask = {
  type: TaskType.SESSION_COOKIES,
  label: "Session Cookies",
  icon: (props: LucideProps) => (
    <CookieIcon className="stroke-orange-400" {...props} />
  ),
  isEntryPoint: false,
  inputs: [
    {
      name: "Session Cookies (JSON)",
      type: TaskTypesParams.STRING,
      helperText: "Paste cookie JSON array here to restore session",
      required: true,
      hideHandler: true,
    },
  ] as const,
  outputs: [
    {
      name: "Session",
      type: TaskTypesParams.SESSION_PARAM,
    },
  ] as const,
};
