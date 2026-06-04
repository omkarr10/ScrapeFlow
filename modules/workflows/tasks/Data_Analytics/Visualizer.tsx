import { BarChartIcon, LucideProps } from "lucide-react";
import { TaskType, TaskTypesParams } from "../../types";

export const Visualizer = {
  type: TaskType.VISUALIZER,
  label: "Data Visualizer",
  icon: (props: LucideProps) => (
    <BarChartIcon className="stroke-yellow-400" {...props} />
  ),
  isEntryPoint: false,
  inputs: [
    {
      name: "Data",
      type: TaskTypesParams.STRING,
      helperText: "JSON array data to visualize",
      required: true,
    },
    {
      name: "Chart Configuration",
      type: TaskTypesParams.CHART_CONFIG,
      helperText: "Configure chart type and field mappings",
      required: true,
      hideHandler: true,
    },
  ] as const,
  outputs: [
    {
      name: "Chart Data",
      type: TaskTypesParams.STRING,
      hideHandler: true,
    },
  ] as const,
};
