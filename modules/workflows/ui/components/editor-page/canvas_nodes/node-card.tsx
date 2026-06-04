"use client";

import { cn } from "@/lib/utils";
import { useFlowValidation } from "@/modules/workflows/hooks/use-flow-validation";
import { useReactFlow } from "@xyflow/react";
import React from "react";
import { getTaskColor, TaskType } from "@/modules/workflows/types";

interface Props {
  children: React.ReactNode;
  nodeId: string;
  isSelected: boolean;
  taskType: TaskType; // Add this prop
}

const NodeCard = ({ children, nodeId, isSelected, taskType }: Props) => {
  const { getNode, setCenter } = useReactFlow();
  const { invalidInputs } = useFlowValidation();
  const hasInvalidInput = invalidInputs.some((node) => node.nodeId === nodeId);

  const centerNode = () => {
    const node = getNode(nodeId);
    if (!node?.position || !node?.measured) return;

    const { x: posX, y: posY } = node.position;
    const { width = 0, height = 0 } = node.measured;

    setCenter(posX + width / 2, posY + height / 2, {
      zoom: 1,
      duration: 500,
    });
  };

  return (
    <div
      onDoubleClick={centerNode}
      className={cn(
        "rounded-md cursor-pointer border-2 border-separate w-[420px] text-xs gap-2 flex flex-col select-none transition-all duration-200 touch-manipulation",
        getTaskColor(taskType),
        isSelected && "border-primary ring-2 ring-primary/20",
        hasInvalidInput && "border-destructive border-2 bg-destructive/10",
      )}
    >
      {children}
    </div>
  );
};

export default NodeCard;
