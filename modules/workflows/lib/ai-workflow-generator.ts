import { TaskType } from "@/modules/workflows/types";

export type AIGenerationMode = "replace" | "modify";

export interface AIGeneratedNode {
  type: TaskType;
  inputs?: Record<string, string>;
}

export interface AIGeneratedConnection {
  fromIndex: number;
  toIndex: number;
  fromOutput?: string;
  toInput?: string;
}

export interface AIWorkflowStructure {
  nodes: AIGeneratedNode[];
  connections: AIGeneratedConnection[];
  description?: string;
}

/**
 * Simplified representation of existing workflow for AI context
 */
export interface ExistingWorkflowContext {
  nodes: Array<{
    index: number;
    type: string;
    label: string;
    inputs: Record<string, string>;
  }>;
  connections: Array<{
    from: { index: number; output: string };
    to: { index: number; input: string };
  }>;
}
