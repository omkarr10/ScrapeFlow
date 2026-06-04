import { TimerIcon, LucideProps } from "lucide-react";
import { TaskType, TaskTypesParams } from "../../types";

export const RandomDelay = {
  type: TaskType.RANDOM_DELAY,
  label: "Random Delay",
  icon: (props: LucideProps) => (
    <TimerIcon className="stroke-orange-400" {...props} />
  ),
  isEntryPoint: false,
  inputs: [
    {
      name: "Web page",
      type: TaskTypesParams.BROWSER_INSTANCE,
      required: true,
    },
    {
      name: "Delay (seconds)",
      type: TaskTypesParams.STRING,
      helperText: "Wait time in seconds (default: 1-3 random)",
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
