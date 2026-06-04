import { FileJson2Icon, LucideProps } from "lucide-react";
import { TaskType, TaskTypesParams } from "../../types";

export const ReadPropertyFromJSON = {
  type: TaskType.READ_PROPERTY_FROM_JSON,
  label: "Read Property from JSON",
  icon: (props: LucideProps) => (
    <FileJson2Icon className="stroke-purple-400" {...props} />
  ),
  isEntryPoint: false,
  inputs: [
    {
      name: "JSON",
      type: TaskTypesParams.STRING,
      required: true,
    },
    {
      name: "Property name",
      type: TaskTypesParams.STRING,
      required: true,
    },
  ] as const,
  outputs: [
    {
      name: "Property value",
      type: TaskTypesParams.STRING,
    },
  ] as const,
};
