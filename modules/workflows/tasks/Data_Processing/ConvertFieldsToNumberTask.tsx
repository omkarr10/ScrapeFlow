import { HashIcon, LucideProps } from "lucide-react";
import { TaskType, TaskTypesParams } from "../../types";

export const ConvertFieldsToNumber = {
  type: TaskType.CONVERT_FIELDS_TO_NUMBER,
  label: "Convert Fields to Number",
  icon: (props: LucideProps) => (
    <HashIcon className="stroke-purple-400" {...props} />
  ),
  isEntryPoint: false,
  inputs: [
    {
      name: "Array",
      type: TaskTypesParams.STRING,
      helperText: "JSON array with string fields to convert",
      required: true,
    },
    {
      name: "Fields",
      type: TaskTypesParams.STRING,
      helperText: "Comma-separated field names (e.g., 'price,rating,reviews')",
      required: true,
      hideHandler: true,
    },
  ] as const,
  outputs: [
    {
      name: "Converted Array",
      type: TaskTypesParams.STRING,
      helperText: "Array with numeric fields converted",
    },
  ] as const,
};
