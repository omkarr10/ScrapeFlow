import React from "react";
import { Button } from "@/components/ui/button";

import { TaskType } from "@/modules/workflows/types";
import { TaskRegistry } from "@/modules/workflows/tasks/registry";
import { useWorkflowEditor } from "../workflow-editor-context";
import { useSidebar } from "@/components/ui/sidebar";

interface Props {
  taskType: TaskType;
}

const TaskMenuItem = ({ taskType }: Props) => {
  const task = TaskRegistry[taskType as keyof typeof TaskRegistry];
  const { addNodeByClick } = useWorkflowEditor();
  const { isMobile, setOpenMobile } = useSidebar();

  const onDragStart = (event: React.DragEvent, type: TaskType) => {
    event.dataTransfer.setData("application/reactflow", type);
    event.dataTransfer.effectAllowed = "move";
  };

  const handleClick = () => {
    // Add node via click (works for both mobile and desktop)
    addNodeByClick(taskType);
    // Close mobile sidebar after adding
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  return (
    <Button
      variant="secondary"
      className="flex justify-between items-center border w-full touch-manipulation"
      // Only enable draggable on non-mobile - draggable blocks touch events
      draggable={!isMobile}
      onDragStart={(event) => !isMobile && onDragStart(event, taskType)}
      onClick={handleClick}
    >
      <div className="flex justify-center items-center gap-1.5 ">
        <task.icon size={20} />
        <p>{task.label}</p>
      </div>
    </Button>
  );
};

export default TaskMenuItem;
