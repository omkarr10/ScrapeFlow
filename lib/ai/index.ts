export {
  callAI,
  callAISimple,
  callAIJson,
  extractWithAI,
  analyzeSentiment,
  summarizeWithAI,
  generateWorkflow,
  testAIConnection,
  resolveCredential,
  callProvider,
  testProviderConnection,
} from "./client";

// Types
export type {
  AIProvider,
  AIProviderConfig,
  AIMessage,
  AIRequestOptions,
  AISimpleRequestOptions,
  AIUsage,
  AINormalizedResponse,
  AIJsonResponse,
  AITaskType,
  SentimentResult,
  SummaryResult,
  OpenAIRawResponse,
  AnthropicRawResponse,
  GeminiRawResponse,
} from "./types";
export { AIError } from "./types";

// Prompts
export {
  getPromptForTask,
  getSummaryLengthInstruction,
  EXTRACT_SYSTEM_PROMPT,
  SUMMARIZE_SYSTEM_PROMPT,
  SUMMARY_LENGTH_INSTRUCTIONS,
  GENERIC_SYSTEM_PROMPT,
} from "./prompts";
