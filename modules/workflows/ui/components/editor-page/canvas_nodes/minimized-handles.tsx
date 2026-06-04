"use client";
import { cn } from "@/lib/utils";
import { ColorForHandle, TaskParam } from "@/modules/workflows/types";
import { Handle, Position, useEdges } from "@xyflow/react";
import React from "react";

interface MinimizedHandlesProps {
  nodeId: string;
  inputs: TaskParam[];
  outputs: TaskParam[];
}

export const MinimizedHandles = ({
  nodeId,
  inputs,
  outputs,
}: MinimizedHandlesProps) => {
  const edges = useEdges();

  const incomingEdges = edges.filter((edge) => edge.target === nodeId);
  const outgoingEdges = edges.filter((edge) => edge.source === nodeId);

  // Filter inputs that have visible handles
  const visibleInputs = inputs.filter((input) => !input.hideHandler);
  const visibleOutputs = outputs.filter((output) => !output.hideHandler);

  return (
    <div className="flex justify-between items-center px-3 py-2 bg-card/70 rounded-b-sm">
      {/* Input handles on the left */}
      <div className="flex flex-col gap-1">
        {visibleInputs.map((input, index) => {
          const isConnected = incomingEdges.some(
            (edge) => edge.targetHandle === input.name,
          );
          return (
            <div
              key={input.name}
              className="relative flex items-center gap-1.5 p-1 bg-blue-500/10 rounded-sm border border-blue-200/50"
            >
              <Handle
                id={input.name}
                type="target"
                position={Position.Left}
                className={cn(
                  "!bg-muted-foreground !border-2 !border-background !-left-5 !w-4 !h-4",
                  ColorForHandle[input.type],
                  isConnected && "!ring-2 !ring-primary/50",
                )}
              />
              <span className="text-[10px] font-medium text-blue-700 dark:text-blue-300 truncate max-w-[80px]">
                {input.name}
              </span>
            </div>
          );
        })}
        {visibleInputs.length === 0 && (
          <span className="text-[10px] text-muted-foreground">No inputs</span>
        )}
      </div>

      {/* Output handles on the right */}
      <div className="flex flex-col gap-2 items-end">
        {visibleOutputs.map((output, index) => {
          const isConnected = outgoingEdges.some(
            (edge) => edge.sourceHandle === output.name,
          );
          return (
            <div
              key={output.name}
              className="relative flex items-center gap-1.5 p-1 bg-emerald-500/10 rounded-sm border border-emerald-200/50"
            >
              <span className="text-[10px] font-medium text-emerald-700 dark:text-emerald-300 truncate max-w-[80px]">
                {output.name}
              </span>
              <Handle
                id={output.name}
                type="source"
                position={Position.Right}
                className={cn(
                  "!bg-muted-foreground !border-2 !border-background !-right-5 !w-4 !h-4",
                  ColorForHandle[output.type],
                  isConnected && "!ring-2 !ring-primary/50",
                )}
              />
            </div>
          );
        })}
        {visibleOutputs.length === 0 && (
          <span className="text-[10px] text-muted-foreground">No outputs</span>
        )}
      </div>
    </div>
  );
};
