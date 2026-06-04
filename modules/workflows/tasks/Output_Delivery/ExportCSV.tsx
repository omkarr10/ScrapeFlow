import { FileSpreadsheetIcon, LucideProps } from "lucide-react";
import { TaskType, TaskTypesParams } from "../../types";

export const ExportCSV = {
  type: TaskType.EXPORT_CSV,
  label: "Export to CSV",
  icon: (props: LucideProps) => (
    <FileSpreadsheetIcon className="stroke-teal-400" {...props} />
  ),
  isEntryPoint: false,
  inputs: [
    {
      name: "Data",
      type: TaskTypesParams.STRING,
      helperText: "JSON array to convert to CSV",
      required: true,
    },
    {
      name: "Filename",
      type: TaskTypesParams.STRING,
      helperText: "Filename (without .csv)",
      required: false,
      hideHandler: true,
    },
  ] as const,
  outputs: [
    {
      name: "CSV Content",
      type: TaskTypesParams.STRING,
      hideHandler: true,
    },
  ] as const,
};
