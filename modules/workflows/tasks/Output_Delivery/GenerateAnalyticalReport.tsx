import { FileTextIcon, LucideProps } from "lucide-react";
import { TaskType, TaskTypesParams } from "../../types";

export const GenerateAnalyticalReport = {
  type: TaskType.GENERATE_ANALYTICAL_REPORT,
  label: "Generate Analytical Report",
  icon: (props: LucideProps) => (
    <FileTextIcon className="stroke-teal-400" {...props} />
  ),
  isEntryPoint: false,
  inputs: [
    {
      name: "Data",
      type: TaskTypesParams.STRING,
      helperText: "Data to analyze (JSON array, object, or text)",
      required: true,
      variant: "textarea" as const,
    },
    {
      name: "Credentials",
      type: TaskTypesParams.CREDENTIAL,
      helperText: "Select AI model for report generation",
      required: true,
    },
  ] as const,
  outputs: [
    {
      name: "Report",
      type: TaskTypesParams.STRING,
      hideHandler: true,
    },
  ] as const,
};
