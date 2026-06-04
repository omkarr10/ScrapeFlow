import { LucideProps, PackageIcon } from "lucide-react";
import { TaskType, TaskTypesParams } from "../../types";

export const TransformArraysToObjects = {
  type: TaskType.TRANSFORM_ARRAYS_TO_OBJECTS,
  label: "Transform arrays to objects",
  icon: (props: LucideProps) => (
    <PackageIcon className="stroke-purple-400" {...props} />
  ),
  isEntryPoint: false,
  inputs: [
    {
      name: "JSON",
      type: TaskTypesParams.STRING,
      required: true,
    },
  ] as const,
  outputs: [
    {
      name: "Transformed JSON",
      type: TaskTypesParams.STRING,
    },
  ] as const,
};
