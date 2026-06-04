import { NodeProps } from "@xyflow/react";
import { memo } from "react";
import NodeCard from "./node-card";
import NodeHeader from "./node-header";
import { AppNodeData } from "@/modules/workflows/types";
import { NodeInput, NodeInputs } from "./node-inputs";
import { NodeOutput, NodeOutputs } from "./node-outputs";
import { Badge } from "@/components/ui/badge";
import { TaskRegistry } from "@/modules/workflows/tasks/registry";
import { useNodeMinimize } from "@/modules/workflows/hooks/use-node-minimize";
import { MinimizedHandles } from "./minimized-handles";
import { Separator } from "@/components/ui/separator";

const DEV_MODE = process.env.NEXT_PUBLIC_DEV_MODE === "true";

export const NodeComponent = memo((props: NodeProps) => {
  const nodeData = props.data as AppNodeData;
  const task = TaskRegistry[nodeData.type as keyof typeof TaskRegistry];
  const { isMinimized } = useNodeMinimize();
  const minimized = isMinimized(props.id);

  // Safety check: if task type is invalid, show error instead of crashing
  if (!task) {
    return (
      <NodeCard
        nodeId={props.id}
        isSelected={!!props.selected}
        taskType={nodeData.type}
      >
        <div className="p-4 text-destructive">
          <p className="font-bold">Invalid Task Type</p>
          <p className="text-sm">Type: {nodeData.type}</p>
          <p className="text-xs mt-2">
            This task type doesn't exist in the registry.
          </p>
        </div>
      </NodeCard>
    );
  }

  return (
    <NodeCard
      nodeId={props.id}
      isSelected={!!props.selected}
      taskType={nodeData.type}
    >
      {DEV_MODE && (
        <Badge className="w-full rounded-sm">DEV MODE: {props.id}</Badge>
      )}
      <NodeHeader taskType={nodeData.type} nodeId={props.id} />

      {minimized ? (
        <MinimizedHandles
          nodeId={props.id}
          inputs={task.inputs as any}
          outputs={task.outputs as any}
        />
      ) : (
        <div className="flex flex-col gap-4">
          <NodeInputs>
            {task.inputs.map((input) => (
              <NodeInput key={input.name} input={input} nodeId={props.id} />
            ))}
          </NodeInputs>

          <NodeOutputs>
            {task.outputs.map((output, index) => (
              <NodeOutput
                key={output.name}
                output={output}
                nodeId={props.id}
                isLast={index === task.outputs.length - 1}
              />
            ))}
          </NodeOutputs>
        </div>
      )}
    </NodeCard>
  );
});
