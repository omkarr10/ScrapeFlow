import { getDecryptedCredentialById } from "@/modules/credentials/server/credential-queries";
import { CredentialTypeConfig } from "@/modules/credentials/types";
import { callProvider, testProviderConnection } from "./providers";
import {
  AIProviderConfig,
  AIMessage,
  AINormalizedResponse,
  AIJsonResponse,
  AIError,
} from "./types";
import { getPromptForTask } from "./prompts";

export async function resolveCredential(
  credentialId: string,
): Promise<AIProviderConfig> {
  const credential = await getDecryptedCredentialById(credentialId);

  if (!credential) {
    throw new AIError("Invalid credential ID", "CUSTOM", 400);
  }

  const credentialType = credential.type;
  const config = CredentialTypeConfig[credentialType];

  if (!config) {
    throw new AIError(
      `Invalid credential type: ${credentialType}`,
      credentialType,
      400,
    );
  }

  const baseUrl = credential.metadata?.baseUrl || config.defaultBaseUrl;
  if (config.requiresBaseUrl && !baseUrl) {
    throw new AIError(
      `baseUrl is required in metadata for ${credentialType} type`,
      credentialType,
      400,
    );
  }

  const model = credential.metadata?.model || config.defaultModel;
  if (
    !model &&
    credentialType !== "CUSTOM" &&
    credentialType !== "OPENROUTER"
  ) {
    throw new AIError(
      `Model is required for ${credentialType}. Please specify in metadata.`,
      credentialType,
      400,
    );
  }

  return {
    type: credentialType,
    apiKey: credential.value,
    baseUrl: baseUrl || "",
    model: model || "",
  };
}


export interface AICallOptions {
  temperature?: number;
  maxTokens?: number;
  timeout?: number;
}

export async function callAI(
  credentialId: string,
  messages: AIMessage[],
  options: AICallOptions = {},
): Promise<AINormalizedResponse> {
  const provider = await resolveCredential(credentialId);
  return callProvider(provider, messages, options);
}

export async function callAISimple(
  credentialId: string,
  systemPrompt: string,
  userPrompt: string,
  options: AICallOptions = {},
): Promise<AINormalizedResponse> {
  const messages: AIMessage[] = [
    { role: "system", content: systemPrompt },
    { role: "user", content: userPrompt },
  ];
  return callAI(credentialId, messages, options);
}

export async function callAIJson<T = unknown>(
  credentialId: string,
  messages: AIMessage[],
  options: AICallOptions = {},
): Promise<AIJsonResponse<T>> {
  const response = await callAI(credentialId, messages, options);

  let cleaned = response.content.trim();
  if (cleaned.startsWith("```json")) {
    cleaned = cleaned.replace(/^```json\s*\n?/, "").replace(/\n?```\s*$/, "");
  } else if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```\s*\n?/, "").replace(/\n?```\s*$/, "");
  }

  try {
    const data = JSON.parse(cleaned) as T;
    return {
      ...response,
      data,
    };
  } catch (error) {
    throw new AIError(
      `AI returned invalid JSON: ${cleaned.substring(0, 200)}`,
      response.provider,
      500,
      error,
    );
  }
}

export async function extractWithAI(
  credentialId: string,
  content: string,
  prompt: string,
  options: AICallOptions = {},
): Promise<AINormalizedResponse> {
  const systemPrompt = getPromptForTask("extract");
  const messages: AIMessage[] = [
    { role: "system", content: systemPrompt },
    { role: "user", content: content },
    { role: "user", content: prompt },
  ];

  return callAI(credentialId, messages, { temperature: 1, ...options });
}

export async function analyzeSentiment(
  credentialId: string,
  content: string,
  options: AICallOptions = {},
): Promise<AIJsonResponse<{ sentiment: string; confidence: number }>> {
  const systemPrompt = getPromptForTask("sentiment");
  const messages: AIMessage[] = [
    { role: "system", content: systemPrompt },
    {
      role: "user",
      content: `Analyze the sentiment of the following text and return JSON with "sentiment" and "confidence" fields:\n\n${content}`,
    },
  ];

  return callAIJson(credentialId, messages, { temperature: 0.3, ...options });
}

export async function summarizeWithAI(
  credentialId: string,
  content: string,
  lengthInstruction: string,
  options: AICallOptions = {},
): Promise<AIJsonResponse<{ summary: string }>> {
  const systemPrompt = getPromptForTask("summarize");
  const userPrompt = `${lengthInstruction}\n\nSummarize the following content and return JSON with a "summary" field:\n\n${content}`;
  const messages: AIMessage[] = [
    { role: "system", content: systemPrompt },
    { role: "user", content: userPrompt },
  ];

  return callAIJson(credentialId, messages, { temperature: 0.3, ...options });
}

export async function generateWorkflow(
  credentialId: string,
  prompt: string,
  options: AICallOptions = {},
): Promise<AINormalizedResponse> {
  const messages: AIMessage[] = [
    { role: "system", content: prompt },
    {
      role: "user",
      content:
        "Generate a workflow automation based on the user request in the prompt. Respond ONLY with the JSON object as specified in the prompt format.",
    },
  ];

  return callAI(credentialId, messages, { temperature: 1, ...options });
}

export async function testAIConnection(
  credentialId: string,
): Promise<{ success: boolean; message: string }> {
  const provider = await resolveCredential(credentialId);
  return testProviderConnection(provider);
}

export { callProvider, testProviderConnection } from "./providers";
export type {
  AIProviderConfig,
  AIMessage,
  AINormalizedResponse,
  AIJsonResponse,
  AIUsage,
  AIError,
  AITaskType,
} from "./types";
