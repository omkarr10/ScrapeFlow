/**
 * AI Provider Implementations
 * Provider-specific API call logic for each AI provider
 */

import {
  AIProviderConfig,
  AIMessage,
  AINormalizedResponse,
  AIUsage,
  AIError,
  OpenAIRawResponse,
  AnthropicRawResponse,
  GeminiRawResponse,
} from "./types";

// ─── Provider Request Builders ──────────────────────────────────

interface ProviderRequest {
  url: string;
  headers: Record<string, string>;
  body: unknown;
}

/**
 * Build request for OpenAI-compatible APIs (OpenAI, Groq, Ollama, OpenRouter, Custom)
 */
function buildOpenAICompatibleRequest(
  config: AIProviderConfig,
  messages: AIMessage[],
  options: { temperature?: number; maxTokens?: number },
): ProviderRequest {
  // Handle cases where baseUrl might already include /chat/completions
  const endpoint = config.baseUrl.endsWith("/chat/completions")
    ? config.baseUrl
    : `${config.baseUrl}/chat/completions`;

  return {
    url: endpoint,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: {
      model: config.model,
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
      temperature: options.temperature ?? 1,
      ...(options.maxTokens && { max_tokens: options.maxTokens }),
    },
  };
}

/**
 * Build request for Anthropic Claude API
 */
function buildAnthropicRequest(
  config: AIProviderConfig,
  messages: AIMessage[],
  options: { temperature?: number; maxTokens?: number },
): ProviderRequest {
  // Extract system message if present
  const systemMessage = messages.find((m) => m.role === "system");
  const userMessages = messages.filter((m) => m.role !== "system");

  return {
    url: `${config.baseUrl}/messages`,
    headers: {
      "Content-Type": "application/json",
      "x-api-key": config.apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: {
      model: config.model,
      max_tokens: options.maxTokens ?? 4096,
      temperature: options.temperature ?? 1,
      ...(systemMessage && { system: systemMessage.content }),
      messages: userMessages.map((m) => ({ role: m.role, content: m.content })),
    },
  };
}

/**
 * Build request for Google Gemini API
 */
function buildGeminiRequest(
  config: AIProviderConfig,
  messages: AIMessage[],
  options: { temperature?: number },
): ProviderRequest {
  // Combine all messages into a single text for Gemini
  const combinedText = messages.map((m) => m.content).join("\n\n");

  return {
    url: `${config.baseUrl}/models/${config.model}:generateContent?key=${config.apiKey}`,
    headers: {
      "Content-Type": "application/json",
    },
    body: {
      contents: [
        {
          parts: [{ text: combinedText }],
        },
      ],
      generationConfig: {
        temperature: options.temperature ?? 1,
      },
    },
  };
}

// ─── Response Normalizers ───────────────────────────────────────

/**
 * Normalize OpenAI-compatible response to standard format
 */
function normalizeOpenAIResponse(
  response: OpenAIRawResponse,
  provider: AIProviderConfig["type"],
): AINormalizedResponse {
  const content = response.choices?.[0]?.message?.content || "";
  const usage: AIUsage = {
    promptTokens: response.usage?.prompt_tokens || 0,
    completionTokens: response.usage?.completion_tokens || 0,
    totalTokens: response.usage?.total_tokens || 0,
  };

  return {
    content,
    usage,
    rawResponse: response,
    provider,
  };
}

/**
 * Normalize Anthropic response to standard format
 */
function normalizeAnthropicResponse(
  response: AnthropicRawResponse,
): AINormalizedResponse {
  const content = response.content?.[0]?.text || "";
  const usage: AIUsage = {
    promptTokens: response.usage?.input_tokens || 0,
    completionTokens: response.usage?.output_tokens || 0,
    totalTokens:
      (response.usage?.input_tokens || 0) +
      (response.usage?.output_tokens || 0),
  };

  return {
    content,
    usage,
    rawResponse: response,
    provider: "ANTHROPIC",
  };
}

/**
 * Normalize Gemini response to standard format
 */
function normalizeGeminiResponse(
  response: GeminiRawResponse,
): AINormalizedResponse {
  const content = response.candidates?.[0]?.content?.parts?.[0]?.text || "";
  const usage: AIUsage = {
    promptTokens: response.usageMetadata?.promptTokenCount || 0,
    completionTokens: response.usageMetadata?.candidatesTokenCount || 0,
    totalTokens: response.usageMetadata?.totalTokenCount || 0,
  };

  return {
    content,
    usage,
    rawResponse: response,
    provider: "GEMINI",
  };
}

// ─── Main Provider Caller ───────────────────────────────────────

export interface CallProviderOptions {
  temperature?: number;
  maxTokens?: number;
  timeout?: number;
}

/**
 * Call an AI provider with the given configuration and messages
 * Returns a normalized response regardless of provider
 */
export async function callProvider(
  config: AIProviderConfig,
  messages: AIMessage[],
  options: CallProviderOptions = {},
): Promise<AINormalizedResponse> {
  let request: ProviderRequest;

  // Build provider-specific request
  switch (config.type) {
    case "OPENAI":
    case "GROQ":
    case "OLLAMA":
    case "OPENROUTER":
    case "CUSTOM":
      request = buildOpenAICompatibleRequest(config, messages, options);
      break;
    case "ANTHROPIC":
      request = buildAnthropicRequest(config, messages, options);
      break;
    case "GEMINI":
      request = buildGeminiRequest(config, messages, options);
      break;
    default:
      throw new AIError(
        `Unsupported provider type: ${config.type}`,
        config.type,
      );
  }

  // Make the API request
  const controller = new AbortController();
  const timeoutId = options.timeout
    ? setTimeout(() => controller.abort(), options.timeout)
    : null;

  try {
    const response = await fetch(request.url, {
      method: "POST",
      headers: request.headers,
      body: JSON.stringify(request.body),
      signal: controller.signal,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new AIError(
        `API request failed: ${response.status} - ${
          (errorData as { error?: { message?: string } }).error?.message ||
          response.statusText
        }`,
        config.type,
        response.status,
        errorData,
      );
    }

    const data = await response.json();

    // Normalize response based on provider
    switch (config.type) {
      case "ANTHROPIC":
        return normalizeAnthropicResponse(data as AnthropicRawResponse);
      case "GEMINI":
        return normalizeGeminiResponse(data as GeminiRawResponse);
      default:
        return normalizeOpenAIResponse(data as OpenAIRawResponse, config.type);
    }
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
}

// ─── Connection Test Helpers ────────────────────────────────────

export interface TestConnectionResult {
  success: boolean;
  message: string;
}

/**
 * Test connection to an AI provider
 * Uses provider-specific lightweight endpoints when possible
 */
export async function testProviderConnection(
  config: AIProviderConfig,
): Promise<TestConnectionResult> {
  try {
    switch (config.type) {
      case "OPENAI":
      case "GROQ":
      case "OPENROUTER": {
        // Use models endpoint for these providers
        const response = await fetch(`${config.baseUrl}/models`, {
          headers: {
            Authorization: `Bearer ${config.apiKey}`,
          },
        });
        if (!response.ok) {
          const error = await response.text();
          throw new Error(`API error: ${error}`);
        }
        return { success: true, message: "Connection successful" };
      }

      case "OLLAMA": {
        // Ollama uses /tags endpoint
        const ollamaUrl = config.baseUrl.replace(/\/v1$/, "");
        const response = await fetch(`${ollamaUrl}/tags`);
        if (!response.ok) {
          const error = await response.text();
          throw new Error(`Ollama API error: ${error}`);
        }
        return { success: true, message: "Connection successful" };
      }

      case "ANTHROPIC": {
        // Anthropic requires a minimal message request
        const response = await fetch(`${config.baseUrl}/messages`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-api-key": config.apiKey,
            "anthropic-version": "2023-06-01",
          },
          body: JSON.stringify({
            model: config.model,
            max_tokens: 1,
            messages: [{ role: "user", content: "test" }],
          }),
        });
        if (!response.ok) {
          const error = await response.text();
          throw new Error(`Anthropic API error: ${error}`);
        }
        return { success: true, message: "Connection successful" };
      }

      case "GEMINI": {
        const response = await fetch(
          `${config.baseUrl}/models/${config.model}:generateContent?key=${config.apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: "test" }] }],
            }),
          },
        );
        if (!response.ok) {
          const error = await response.text();
          throw new Error(`Gemini API error: ${error}`);
        }
        return { success: true, message: "Connection successful" };
      }

      case "CUSTOM": {
        if (!config.baseUrl) {
          throw new Error("Base URL is required for custom providers");
        }
        const response = await fetch(config.baseUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${config.apiKey}`,
          },
          body: JSON.stringify({
            model: config.model || "gpt-3.5-turbo",
            messages: [{ role: "user", content: "test" }],
            max_tokens: 1,
          }),
        });
        if (!response.ok) {
          const error = await response.text();
          throw new Error(`Custom API error: ${error}`);
        }
        return { success: true, message: "Connection successful" };
      }

      default:
        throw new Error(`Unsupported provider type: ${config.type}`);
    }
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Connection test failed",
    };
  }
}
