import { RepeatIcon, LucideProps } from "lucide-react";
import { TaskType, TaskTypesParams } from "../../types";

export const LoopStartArray = {
  type: TaskType.LOOP_START_ARRAY,
  label: "Loop (Array)",
  icon: (props: LucideProps) => (
    <RepeatIcon className="stroke-orange-400" {...props} />
  ),
  isEntryPoint: false,
  isLoopStart: true,
  inputs: [
    {
      name: "Source Array",
      type: TaskTypesParams.STRING,
      helperText:
        "JSON array to iterate over (from Extract Structured List, etc.)",
      required: true,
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
