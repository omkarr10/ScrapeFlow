import { OctagonXIcon, LucideProps } from "lucide-react";
import { TaskType, TaskTypesParams } from "../../types";

export const StopWorkflow = {
  type: TaskType.STOP_WORKFLOW,
  label: "Stop Workflow",
  icon: (props: LucideProps) => (
    <OctagonXIcon className="stroke-orange-400" {...props} />
  ),
  isEntryPoint: false,
  inputs: [
    {
      name: "Data",
      type: TaskTypesParams.STRING,
      helperText: "Connect from a branch to control when this task runs",
      required: false,
    },
    {
      name: "Message",
      type: TaskTypesParams.STRING,
      helperText: "Optional reason for stopping the workflow",
      required: false,
      hideHandler: true,
    },
  ] as const,
  outputs: [
    {
      name: "Stopped",
      type: TaskTypesParams.STRING,
      hideHandler: true,
    },
  ] as const,
};
