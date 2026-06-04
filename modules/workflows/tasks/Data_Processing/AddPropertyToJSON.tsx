import { DatabaseIcon, LucideProps } from "lucide-react";
import { TaskType, TaskTypesParams } from "../../types";

export const AddPropertyToJSON = {
  type: TaskType.ADD_PROPERTY_TO_JSON,
  label: "Add Property to JSON",
  icon: (props: LucideProps) => (
    <DatabaseIcon className="stroke-purple-400" {...props} />
  ),
  isEntryPoint: false,
  inputs: [
    {
      name: "JSON",
      type: TaskTypesParams.STRING,
      required: false,
      helperText: "Existing JSON object (leave empty to create new)",
    },
    {
      name: "Property name",
      type: TaskTypesParams.STRING,
      required: false,
      helperText: "Property key (optional if merging JSON objects)",
    },
    {
      name: "Property value",
      type: TaskTypesParams.STRING,
      required: true,
      helperText: "Value to add (can be primitive or JSON object)",
    },
  ] as const,
  outputs: [
    {
      name: "Updated JSON",
      type: TaskTypesParams.STRING,
    },
  ] as const,
};
