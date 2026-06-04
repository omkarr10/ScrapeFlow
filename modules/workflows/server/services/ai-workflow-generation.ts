import { TRPCError } from "@trpc/server";
import {
  generateWorkflowAIPrompt,
  generateModifyWorkflowPrompt,
} from "../../lib/ai-prompts";
import type {
  AIWorkflowStructure,
  AIGenerationMode,
  ExistingWorkflowContext,
} from "../../lib/ai-workflow-generator";
import { TaskRegistry } from "../../tasks/registry";
import { TaskType } from "../../types";
import { callAI, AIError } from "@/lib/ai";

export async function generateWorkflowWithAI(params: {
  userPrompt: string;
  credentialId: string;
  userId: string;
  mode?: AIGenerationMode;
  existingWorkflow?: ExistingWorkflowContext;
}): Promise<AIWorkflowStructure> {
  const {
    userPrompt,
    credentialId,
    mode = "replace",
    existingWorkflow,
  } = params;

  try {
    // Build the appropriate prompt based on mode
    let systemPrompt: string;

    if (mode === "modify" && existingWorkflow) {
      // Use modify prompt that includes existing workflow context
      systemPrompt = generateModifyWorkflowPrompt(existingWorkflow, userPrompt);
    } else {
      // Use standard generation prompt with user request appended
      systemPrompt = `${generateWorkflowAIPrompt()}\n\n${userPrompt}`;
    }

    // Use centralized AI client
    const response = await callAI(
      credentialId,
      [
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content:
            "Generate a workflow automation based on the user request in the prompt. Respond ONLY with the JSON object as specified in the prompt format.",
        },
      ],
      { temperature: 1 },
    );

    // Parse AI response - clean up any markdown code blocks if present
    let cleanedResponse = response.content.trim();

    // Remove markdown code blocks if AI wrapped the JSON
    if (cleanedResponse.startsWith("```json")) {
      cleanedResponse = cleanedResponse
        .replace(/^```json\s*\n?/, "")
        .replace(/\n?```\s*$/, "");
    } else if (cleanedResponse.startsWith("```")) {
      cleanedResponse = cleanedResponse
        .replace(/^```\s*\n?/, "")
        .replace(/\n?```\s*$/, "");
    }

    let aiWorkflow: AIWorkflowStructure;
    try {
      aiWorkflow = JSON.parse(cleanedResponse);

      // Log the AI response for debugging (only in development)
      if (process.env.NODE_ENV === "development") {
        console.log(
          "AI Generated Workflow:",
          JSON.stringify(aiWorkflow, null, 2),
        );
      }
    } catch (parseError) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: `AI returned invalid JSON format: ${
          (parseError as Error).message
        }. Response: ${cleanedResponse.substring(0, 200)}`,
      });
    }

    // Validate the structure
    if (!aiWorkflow.nodes || !Array.isArray(aiWorkflow.nodes)) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "AI response missing nodes array",
      });
    }

    if (!aiWorkflow.connections || !Array.isArray(aiWorkflow.connections)) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "AI response missing connections array",
      });
    }

    // Validate each node has a type and it exists in registry
    aiWorkflow.nodes.forEach((node, index) => {
      if (!node.type) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: `Node at index ${index} missing type`,
        });
      }

      // Check if task type exists in registry
      if (!TaskRegistry[node.type as TaskType]) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: `Node at index ${index} has invalid task type: "${
            node.type
          }". Valid types are: ${Object.keys(TaskRegistry).join(", ")}`,
        });
      }
    });

    // Validate connections reference valid node indices and have compatible types
    aiWorkflow.connections.forEach((connection, index) => {
      if (
        connection.fromIndex < 0 ||
        connection.fromIndex >= aiWorkflow.nodes.length
      ) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: `Connection ${index} has invalid fromIndex: ${connection.fromIndex}`,
        });
      }
      if (
        connection.toIndex < 0 ||
        connection.toIndex >= aiWorkflow.nodes.length
      ) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: `Connection ${index} has invalid toIndex: ${connection.toIndex}`,
        });
      }

      // Validate connection handles match actual task inputs/outputs
      const fromNode = aiWorkflow.nodes[connection.fromIndex];
      const toNode = aiWorkflow.nodes[connection.toIndex];
      const fromTask = TaskRegistry[fromNode.type as TaskType];
      const toTask = TaskRegistry[toNode.type as TaskType];

      if (fromTask && toTask && connection.fromOutput && connection.toInput) {
        // Check if output exists
        const outputExists = fromTask.outputs.some(
          (o) => o.name === connection.fromOutput,
        );
        if (!outputExists) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: `Connection ${index}: Task "${
              fromNode.type
            }" doesn't have output "${
              connection.fromOutput
            }". Valid outputs: ${fromTask.outputs
              .map((o) => o.name)
              .join(", ")}`,
          });
        }

        // Check if input exists
        const inputExists = toTask.inputs.some(
          (i) => i.name === connection.toInput,
        );
        if (!inputExists) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: `Connection ${index}: Task "${
              toNode.type
            }" doesn't have input "${
              connection.toInput
            }". Valid inputs: ${toTask.inputs.map((i) => i.name).join(", ")}`,
          });
        }

        // Check if types match
        const output = fromTask.outputs.find(
          (o) => o.name === connection.fromOutput,
        );
        const input = toTask.inputs.find((i) => i.name === connection.toInput);
        if (output && input && output.type !== input.type) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: `Connection ${index}: Type mismatch! ${fromNode.type}."${connection.fromOutput}" (${output.type}) cannot connect to ${toNode.type}."${connection.toInput}" (${input.type})`,
          });
        }
      }
    });

    return aiWorkflow;
  } catch (error) {
    if (error instanceof TRPCError) {
      throw error;
    }

    if (error instanceof AIError) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: `AI workflow generation failed: ${error.message}`,
      });
    }

    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: `Failed to generate workflow: ${(error as Error).message}`,
    });
  }
}
