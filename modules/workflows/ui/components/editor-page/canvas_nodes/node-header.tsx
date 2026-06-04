"use client";
import {
  AppNode,
  TaskType,
  getButtonHoverColor,
} from "@/modules/workflows/types";
import React from "react";
import { cn } from "@/lib/utils";
import {
  CopyIcon,
  GripVerticalIcon,
  TrashIcon,
  Maximize2Icon,
  Minimize2Icon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useReactFlow } from "@xyflow/react";
import { TaskRegistry } from "@/modules/workflows/tasks/registry";
import { useNodeMinimize } from "@/modules/workflows/hooks/use-node-minimize";

interface Props {
  taskType: TaskType;
  nodeId: string;
}

const NodeHeader = ({ taskType, nodeId }: Props) => {
  const task = TaskRegistry[taskType as keyof typeof TaskRegistry];
  const { deleteElements, getNode, addNodes, updateNodeData } = useReactFlow();
  const { toggleMinimize, isMinimized } = useNodeMinimize();
  const minimized = isMinimized(nodeId);
  const node = getNode(nodeId) as AppNode;
  const isHeadless = node?.data?.headless ?? false;

  const handleHeadlessToggle = (checked: boolean) => {
    updateNodeData(nodeId, { headless: checked });
  };

  return (
    <div className="flex items-center gap-2 p-2 drag-handle cursor-grab">
      <div className="flex justify-between items-center w-full">
        <div className="flex flex-row items-center gap-1">
          <task.icon size={16} />
          <p className="text-xs font-bold uppercase text-muted-foreground">
            {task.label}
          </p>
        </div>
        <div className="flex gap-0.5 items-center">
          {taskType === TaskType.LAUNCH_BROWSER && (
            <div
              className="flex items-center gap-1.5 mr-1"
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
              title={
                isHeadless
                  ? "Headless mode: ON (no browser UI)"
                  : "Headless mode: OFF (browser UI visible)"
              }
            >
              <span className="text-xs text-muted-foreground">Window</span>
              <Switch
                checked={isHeadless}
                onCheckedChange={handleHeadlessToggle}
                className="w-8 data-[state=checked]:bg-primary"
              />
            </div>
          )}
          <Button
            variant={"ghost"}
            size={"icon"}
            onClick={() => {
              deleteElements({
                nodes: [{ id: nodeId }],
              });
            }}
            className={cn("transition-colors", getButtonHoverColor(taskType))}
          >
            <TrashIcon size={12} />
          </Button>
          <Button
            variant={"ghost"}
            size={"icon"}
            onClick={() => {
              const node = getNode(nodeId) as AppNode;
              const newX = node.position.x;
              const newY = node.position.y + (node.measured?.height ?? 0) + 20;
              const newNode: AppNode = {
                id: crypto.randomUUID(),
                type: "ScrapeFlowNode",
                dragHandle: ".drag-handle",
                position: { x: newX, y: newY },
                data: {
                  type: node.data.type,
                  inputs: { ...node.data.inputs },
                },
              };
              addNodes([newNode]);
            }}
            className={cn("transition-colors", getButtonHoverColor(taskType))}
          >
            <CopyIcon size={12} />
          </Button>
          <Button
            variant={"ghost"}
            size={"icon"}
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              toggleMinimize(nodeId);
            }}
            title={minimized ? "Expand node" : "Minimize node"}
            className={cn("transition-colors", getButtonHoverColor(taskType))}
          >
            {minimized ? (
              <Maximize2Icon size={12} />
            ) : (
              <Minimize2Icon size={12} />
            )}
          </Button>
          <Button
            variant={"ghost"}
            size={"icon"}
            className={cn(
              "drag-handle cursor-grab transition-colors",
              getButtonHoverColor(taskType),
            )}
          >
            <GripVerticalIcon size={20} />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default NodeHeader;
