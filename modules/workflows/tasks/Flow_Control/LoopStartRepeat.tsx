import { Repeat2Icon, LucideProps } from "lucide-react";
import { TaskType, TaskTypesParams } from "../../types";

export const LoopStartRepeat = {
  type: TaskType.LOOP_START_REPEAT,
  label: "Loop (Repeat)",
  icon: (props: LucideProps) => (
    <Repeat2Icon className="stroke-orange-400" {...props} />
  ),
  isEntryPoint: false,
  isLoopStart: true,
  inputs: [
    {
      name: "Repeat Count",
      type: TaskTypesParams.STRING,
      helperText: "Number of times to repeat (positive integer)",
      required: true,
      hideHandler: true,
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
