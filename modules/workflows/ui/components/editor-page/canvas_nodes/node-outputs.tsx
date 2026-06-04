import { cn } from "@/lib/utils";
import { ColorForHandle, TaskParam } from "@/modules/workflows/types";
import { Handle, Position } from "@xyflow/react";
import React from "react";

interface NodeOutputsProps {
  children: React.ReactNode;
}

interface NodeOutputProps {
  output: TaskParam;
  nodeId: string;
  isLast?: boolean;
}

export const NodeOutputs = ({ children }: NodeOutputsProps) => {
  return <div className="flex flex-col gap-2">{children}</div>;
};

export const NodeOutput = ({ output, isLast }: NodeOutputProps) => {
  return (
    <div
      className={cn(
        "flex justify-end relative p-3 rounded-r-md border-r-4 border-r-emerald-400/60 w-full select-none shadow-sm",
        "bg-card/70 backdrop-blur-sm",
        isLast && "rounded-bl-sm",
      )}
    >
      <p className="">{output.name}</p>

      {!output.hideHandler && (
        <Handle
          id={output.name}
          type="source"
          position={Position.Right}
          className={cn(
            "!bg-muted-foreground !border-2 !border-background !-right-2 !w-4 !h-4",
            ColorForHandle[output.type],
          )}
        />
      )}
    </div>
  );
};
