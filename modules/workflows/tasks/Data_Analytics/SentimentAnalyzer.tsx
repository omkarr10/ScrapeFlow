import { HeartPulseIcon, LucideProps } from "lucide-react";
import { TaskType, TaskTypesParams } from "../../types";

export const SentimentAnalyzer = {
  type: TaskType.SENTIMENT_ANALYZER,
  label: "Sentiment Analyzer",
  icon: (props: LucideProps) => (
    <HeartPulseIcon className="stroke-yellow-400" {...props} />
  ),
  isEntryPoint: false,
  inputs: [
    {
      name: "Data",
      type: TaskTypesParams.STRING,
      helperText: "Text, JSON object, or JSON array to analyze",
      required: true,
    },
    {
      name: "Fields",
      type: TaskTypesParams.STRING,
      helperText:
        "Comma-separated field names to extract from JSON objects (optional)",
      required: false,
      hideHandler: true,
    },
  ] as const,
  outputs: [
    {
      name: "Data",
      type: TaskTypesParams.STRING,
    },
  ] as const,
};
