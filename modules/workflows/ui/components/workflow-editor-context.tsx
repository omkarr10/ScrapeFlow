"use client";

import React, {
  createContext,
  ReactNode,
  useState,
  useCallback,
  useContext,
} from "react";
import { TaskType } from "@/modules/workflows/types";

type EditorStatus = "saved" | "unsaved" | "saving" | "running" | "publishing";

interface WorkflowEditorContextType {
  // Status
  status: EditorStatus;
  setStatus: (status: EditorStatus) => void;

  // Dirty state (managed by canvas)
  isDirty: boolean;
  setIsDirty: (dirty: boolean) => void;

  // Undo/Redo state (managed by canvas)
  canUndo: boolean;
  setCanUndo: (can: boolean) => void;
  canRedo: boolean;
  setCanRedo: (can: boolean) => void;

  // Trigger undo/redo from header
  triggerUndo: () => void;
  triggerRedo: () => void;
  onUndo: (() => void) | null;
  onRedo: (() => void) | null;
  registerUndoRedo: (undo: () => void, redo: () => void) => void;

  // Save trigger from run/publish buttons
  markAsSaved: () => void;
  onMarkAsSaved: (() => void) | null;
  registerMarkAsSaved: (callback: () => void) => void;

  // Initial load guard - prevents refetch from overwriting local state
  hasInitializedRef: React.MutableRefObject<boolean>;

  // Add node via click (for mobile sidebar support)
  addNodeByClick: (taskType: TaskType) => void;
  registerAddNode: (callback: (taskType: TaskType) => void) => void;
}

const WorkflowEditorContext = createContext<WorkflowEditorContextType | null>(
  null,
);

interface Props {
  children: ReactNode;
}

export const WorkflowEditorProvider = ({ children }: Props) => {
  const [status, setStatus] = useState<EditorStatus>("saved");
  const [isDirty, setIsDirty] = useState(false);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  // Refs for callbacks from canvas
  const onUndoRef = React.useRef<(() => void) | null>(null);
  const onRedoRef = React.useRef<(() => void) | null>(null);
  const onMarkAsSavedRef = React.useRef<(() => void) | null>(null);
  const hasInitializedRef = React.useRef(false);
  const onAddNodeRef = React.useRef<((taskType: TaskType) => void) | null>(
    null,
  );

  const registerUndoRedo = useCallback((undo: () => void, redo: () => void) => {
    onUndoRef.current = undo;
    onRedoRef.current = redo;
  }, []);

  const registerMarkAsSaved = useCallback((callback: () => void) => {
    onMarkAsSavedRef.current = callback;
  }, []);

  const registerAddNode = useCallback(
    (callback: (taskType: TaskType) => void) => {
      onAddNodeRef.current = callback;
    },
    [],
  );

  const addNodeByClick = useCallback((taskType: TaskType) => {
    onAddNodeRef.current?.(taskType);
  }, []);

  const triggerUndo = useCallback(() => {
    onUndoRef.current?.();
  }, []);

  const triggerRedo = useCallback(() => {
    onRedoRef.current?.();
  }, []);

  const markAsSaved = useCallback(() => {
    onMarkAsSavedRef.current?.();
  }, []);

  return (
    <WorkflowEditorContext.Provider
      value={{
        status,
        setStatus,
        isDirty,
        setIsDirty,
        canUndo,
        setCanUndo,
        canRedo,
        setCanRedo,
        triggerUndo,
        triggerRedo,
        onUndo: onUndoRef.current,
        onRedo: onRedoRef.current,
        registerUndoRedo,
        markAsSaved,
        onMarkAsSaved: onMarkAsSavedRef.current,
        registerMarkAsSaved,
        addNodeByClick,
        registerAddNode,
        hasInitializedRef,
      }}
    >
      {children}
    </WorkflowEditorContext.Provider>
  );
};

export const useWorkflowEditor = () => {
  const context = useContext(WorkflowEditorContext);
  if (!context) {
    throw new Error(
      "useWorkflowEditor must be used within WorkflowEditorProvider",
    );
  }
  return context;
};
