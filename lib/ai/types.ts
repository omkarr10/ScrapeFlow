/**
 * Centralized AI Types
 * All AI-related type definitions for the application
 */

import { CredentialType } from "@/modules/credentials/types";

// ─── Provider Types ─────────────────────────────────────────────

export type AIProvider = CredentialType;

export interface AIProviderConfig {
  type: AIProvider;
  apiKey: string;
  baseUrl: string;
  model: string;
}

// ─── Request Types ──────────────────────────────────────────────

export interface AIMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface AIRequestOptions {
  /** Provider configuration */
  provider: AIProviderConfig;
  /** Messages to send (system + user messages) */
  messages: AIMessage[];
  /** Temperature for generation (0-2, default: 1) */
  temperature?: number;
  /** Maximum tokens to generate */
  maxTokens?: number;
  /** Optional timeout in milliseconds */
  timeout?: number;
}

export interface AISimpleRequestOptions {
  /** Provider configuration */
  provider: AIProviderConfig;
  /** System prompt */
  systemPrompt: string;
  /** User prompt/content */
  userPrompt: string;
  /** Temperature for generation (0-2, default: 1) */
  temperature?: number;
  /** Maximum tokens to generate */
  maxTokens?: number;
}

// ─── Response Types ─────────────────────────────────────────────

export interface AIUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

export interface AINormalizedResponse {
  /** The text content from the AI response */
  content: string;
  /** Token usage information */
  usage: AIUsage;
  /** Original raw response from the provider */
  rawResponse: unknown;
  /** Provider that generated the response */
  provider: AIProvider;
}

export interface AIJsonResponse<T = unknown> extends AINormalizedResponse {
  /** Parsed JSON data */
  data: T;
}

// ─── Provider-Specific Raw Response Types ───────────────────────

export interface OpenAIRawResponse {
  id: string;
  choices: Array<{
    index: number;
    message: {
      role: string;
      content: string;
    };
    finish_reason: string;
  }>;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export interface AnthropicRawResponse {
  id: string;
  type: string;
  role: string;
  content: Array<{
    type: string;
    text: string;
  }>;
  usage: {
    input_tokens: number;
    output_tokens: number;
  };
}

export interface GeminiRawResponse {
  candidates: Array<{
    content: {
      parts: Array<{
        text: string;
      }>;
      role: string;
    };
    finishReason: string;
  }>;
  usageMetadata: {
    promptTokenCount: number;
    candidatesTokenCount: number;
    totalTokenCount: number;
  };
}

// ─── Task-Specific Types ────────────────────────────────────────

export type AITaskType =
  | "extract"
  | "sentiment"
  | "summarize"
  | "workflow_generation"
  | "test_connection";

export interface SentimentResult {
  sentiment: "positive" | "neutral" | "negative";
  confidence: number;
}

export interface SummaryResult {
  summary: string;
}

// ─── Error Types ────────────────────────────────────────────────

export class AIError extends Error {
  constructor(
    message: string,
    public provider: AIProvider,
    public statusCode?: number,
    public rawError?: unknown,
  ) {
    super(message);
    this.name = "AIError";
  }
}
