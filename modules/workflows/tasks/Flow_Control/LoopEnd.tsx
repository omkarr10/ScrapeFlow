import { CheckCircle2Icon, LucideProps } from "lucide-react";
import { TaskType, TaskTypesParams } from "../../types";

export const LoopEnd = {
  type: TaskType.LOOP_END,
  label: "Loop End",
  icon: (props: LucideProps) => (
    <CheckCircle2Icon className="stroke-orange-400" {...props} />
  ),
  isEntryPoint: false,
  isLoopEnd: true,
  inputs: [
    {
      name: "Item Result",
      type: TaskTypesParams.STRING,
      helperText:
        "Result from processing the current item (will be collected into final array)",
      required: true,
    },
  ] as const,
  outputs: [
    {
      name: "Data",
      type: TaskTypesParams.STRING,
    },
  ] as const,
};
