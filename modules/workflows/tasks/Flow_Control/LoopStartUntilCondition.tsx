import { RefreshCwIcon, LucideProps } from "lucide-react";
import { TaskType, TaskTypesParams } from "../../types";

export const LoopStartUntilCondition = {
  type: TaskType.LOOP_START_UNTIL_CONDITION,
  label: "Loop (Until Condition)",
  icon: (props: LucideProps) => (
    <RefreshCwIcon className="stroke-orange-400" {...props} />
  ),
  isEntryPoint: false,
  isLoopStart: true,
  inputs: [
    {
      name: "Max Iterations",
      type: TaskTypesParams.STRING,
      helperText: "Maximum number of iterations (safety limit)",
      required: true,
      hideHandler: true,
    },
    {
      name: "Initial Data",
      type: TaskTypesParams.STRING,
      helperText: "Optional initial data to pass to the first iteration",
      required: false,
    },
  ] as const,
  outputs: [
    {
      name: "Data",
      type: TaskTypesParams.STRING,
    },
    {
      name: "Current Index",
      type: TaskTypesParams.STRING,
    },
  ] as const,
};
