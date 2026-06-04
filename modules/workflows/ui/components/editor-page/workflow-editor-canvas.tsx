"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AppNode, getMinimapNodeColor, TaskType } from "../../../types";
import {
  addEdge,
  Background,
  Connection,
  Controls,
  ControlButton,
  Edge,
  getOutgoers,
  MiniMap,
  ReactFlow,
  useEdgesState,
  useNodesState,
  useReactFlow,
  NodeChange,
  EdgeChange,
  SelectionMode,
  useViewport,
  Node,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { Pointer, Hand } from "lucide-react";

import { NodeComponent } from "./canvas_nodes/node-components";
import { WorkflowGetOne } from "../../../types";
import { CreateFlowNode } from "./canvas_nodes/create-node-flow";
import { DeletableEdge } from "./canvas_nodes/deletable-edge";
import { TaskRegistry } from "@/modules/workflows/tasks/registry";
import { useWorkflowClipboard } from "@/modules/workflows/hooks/use-workflow-shortcuts";
import { useWorkflowEditor } from "../workflow-editor-context";
import LoopContainers from "./loop-containers";
import EmptyCanvasPlaceholder from "./empty-canvas-placeholder";
import { useTheme } from "next-themes";
import { HelperLinesRenderer, applyHelperLinesToChanges } from "./helper-lines";
import { resolveCollisions } from "@/modules/workflows/lib/collision-detection";
import ShareWorkflowButton from "./share-workflow-btn";
import UnpublishWorkflowButton from "./unpublish-workflow-btn";
import PublishWorkflowButton from "./publish-workflow-btn";

interface Props {
  workflow: WorkflowGetOne;
}

const nodeTypes = {
  ScrapeFlowNode: NodeComponent,
};

const edgeTypes = {
  default: DeletableEdge,
};

const HISTORY_LIMIT = 50;
const LOCAL_STORAGE_KEY = "workflow-editor-backup";

interface WorkflowState {
  nodes: AppNode[];
  edges: Edge[];
  viewport: { x: number; y: number; zoom: number };
}

const WorkflowEditorCanvas = ({ workflow }: Props) => {
  const [nodes, setNodes, onNodesChange] = useNodesState<AppNode>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const { setViewport, screenToFlowPosition, updateNodeData, getViewport } =
    useReactFlow();

  const {
    setIsDirty,
    setCanUndo,
    setCanRedo,
    registerUndoRedo,
    registerMarkAsSaved,
    registerAddNode,
    hasInitializedRef,
  } = useWorkflowEditor();

  // Check if workflow is published (read-only)
  const isPublished = workflow.status === "published";

  // Theme detection for MiniMap (defer to client to avoid hydration mismatch)
  const [mounted, setMounted] = useState(false);
  const { resolvedTheme } = useTheme();
  const isDarkMode = mounted && resolvedTheme === "dark";

  useEffect(() => {
    setMounted(true);
  }, []);

  // Selection mode toggle (false = default pan mode, true = drag selection mode)
  const [isSelectionMode, setIsSelectionMode] = useState(false);

  // Helper lines state for alignment guides
  const [helperLineHorizontal, setHelperLineHorizontal] = useState<
    number | undefined
  >(undefined);
  const [helperLineVertical, setHelperLineVertical] = useState<
    number | undefined
  >(undefined);

  // Zoom level from viewport
  const viewport = useViewport();
  const zoomPercentage = Math.round(viewport.zoom * 100);

  // History stacks
  const undoStackRef = useRef<WorkflowState[]>([]);
  const redoStackRef = useRef<WorkflowState[]>([]);
  const lastSavedStateRef = useRef<string>("");

  // Clipboard hook
  const { copy, paste, duplicate } = useWorkflowClipboard();

  // Get current state
  const getCurrentState = useCallback((): WorkflowState => {
    return {
      nodes: nodes as AppNode[],
      edges: edges,
      viewport: getViewport(),
    };
  }, [nodes, edges, getViewport]);

  // Update dirty state and undo/redo availability
  const updateEditorState = useCallback(() => {
    const currentState = JSON.stringify({ nodes, edges });
    const isDirty = currentState !== lastSavedStateRef.current;
    setIsDirty(isDirty);
    setCanUndo(undoStackRef.current.length > 0);
    setCanRedo(redoStackRef.current.length > 0);
  }, [nodes, edges, setIsDirty, setCanUndo, setCanRedo]);

  // Push to history (call BEFORE making changes)
  const pushToHistory = useCallback(() => {
    if (isPublished) return;

    const currentState = getCurrentState();
    undoStackRef.current = [
      ...undoStackRef.current.slice(-(HISTORY_LIMIT - 1)),
      currentState,
    ];
    redoStackRef.current = [];
    updateEditorState();
  }, [getCurrentState, isPublished, updateEditorState]);

  // Undo
  const undo = useCallback(() => {
    if (undoStackRef.current.length === 0 || isPublished) return;

    const currentState = getCurrentState();
    redoStackRef.current = [...redoStackRef.current, currentState];

    const previousState = undoStackRef.current[undoStackRef.current.length - 1];
    undoStackRef.current = undoStackRef.current.slice(0, -1);

    setNodes(previousState.nodes);
    setEdges(previousState.edges);
    setViewport(previousState.viewport);
  }, [getCurrentState, isPublished, setNodes, setEdges, setViewport]);

  // Redo
  const redo = useCallback(() => {
    if (redoStackRef.current.length === 0 || isPublished) return;

    const currentState = getCurrentState();
    undoStackRef.current = [...undoStackRef.current, currentState];

    const nextState = redoStackRef.current[redoStackRef.current.length - 1];
    redoStackRef.current = redoStackRef.current.slice(0, -1);

    setNodes(nextState.nodes);
    setEdges(nextState.edges);
    setViewport(nextState.viewport);
  }, [getCurrentState, isPublished, setNodes, setEdges, setViewport]);

  // Mark as saved
  const markAsSaved = useCallback(() => {
    const currentState = JSON.stringify({ nodes, edges });
    lastSavedStateRef.current = currentState;
    setIsDirty(false);

    // Clear localStorage backup after successful save
    try {
      localStorage.removeItem(LOCAL_STORAGE_KEY);
    } catch (e) {
      console.warn("Failed to clear backup:", e);
    }
  }, [nodes, edges, setIsDirty]);

  // Save to localStorage for crash recovery
  const saveToLocalStorage = useCallback(() => {
    if (isPublished) return;

    // Don't save backup if current state matches last saved state
    // This prevents the backup from being recreated right after a successful database save
    const currentState = JSON.stringify({ nodes, edges });
    if (currentState === lastSavedStateRef.current) {
      // No unsaved changes - clear any stale backup
      try {
        localStorage.removeItem(LOCAL_STORAGE_KEY);
      } catch (e) {
        // Ignore
      }
      return;
    }

    try {
      const backup = {
        workflowId: workflow.id,
        workflowState: getCurrentState(),
        undoStack: undoStackRef.current,
        redoStack: redoStackRef.current,
        timestamp: Date.now(),
      };
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(backup));
    } catch (e) {
      console.warn("Failed to save backup:", e);
    }
  }, [workflow.id, getCurrentState, isPublished, nodes, edges]);

  // Add node via click (for mobile sidebar support)
  const addNodeByClick = useCallback(
    (taskType: TaskType) => {
      if (isPublished) return;

      // Start at center of the current viewport
      const centerPosition = screenToFlowPosition({
        x: window.innerWidth / 2,
        y: window.innerHeight / 2,
      });

      // Find a non-overlapping position by checking existing nodes
      const NODE_WIDTH = 280;
      const NODE_HEIGHT = 200;
      const OFFSET_X = 40;
      const OFFSET_Y = 40;

      let position = { ...centerPosition };
      let attempts = 0;
      const maxAttempts = 50;

      // Check if position overlaps with any existing node
      const isOverlapping = (pos: { x: number; y: number }) => {
        return nodes.some((node) => {
          const dx = Math.abs(node.position.x - pos.x);
          const dy = Math.abs(node.position.y - pos.y);
          return dx < NODE_WIDTH && dy < NODE_HEIGHT;
        });
      };

      // Find a free position by offsetting diagonally
      while (isOverlapping(position) && attempts < maxAttempts) {
        attempts++;
        position = {
          x: centerPosition.x + attempts * OFFSET_X,
          y: centerPosition.y + attempts * OFFSET_Y,
        };
      }

      pushToHistory();

      const newNode = CreateFlowNode({
        nodetype: taskType,
        position,
      });
      setNodes((nds) => nds.concat(newNode));
    },
    [screenToFlowPosition, setNodes, pushToHistory, isPublished, nodes],
  );

  // Register callbacks with context
  useEffect(() => {
    registerUndoRedo(undo, redo);
    registerMarkAsSaved(markAsSaved);
    registerAddNode(addNodeByClick);
  }, [
    undo,
    redo,
    markAsSaved,
    addNodeByClick,
    registerUndoRedo,
    registerMarkAsSaved,
    registerAddNode,
  ]);

  // Update editor state when nodes/edges change
  useEffect(() => {
    updateEditorState();
  }, [updateEditorState]);

  // Save to localStorage on changes (debounced)
  useEffect(() => {
    if (!hasInitializedRef.current) return;

    const timeout = setTimeout(() => {
      saveToLocalStorage();
    }, 500);

    return () => clearTimeout(timeout);
  }, [nodes, edges, saveToLocalStorage, hasInitializedRef]);

  // Initial load from workflow definition
  // Automatically uses whichever version is ahead (local backup or server)
  useEffect(() => {
    // Skip if already initialized (prevents refetch from overwriting local state)
    if (hasInitializedRef.current) return;

    try {
      const flow = JSON.parse(workflow.definition);
      if (!flow) return;

      // Check for recovery backup and automatically use whichever is ahead
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        try {
          const backup = JSON.parse(stored);
          const serverUpdatedAt = new Date(workflow.updatedAt).getTime();

          if (
            backup.workflowId === workflow.id &&
            backup.timestamp > serverUpdatedAt
          ) {
            // Local backup is ahead - automatically restore it
            hasInitializedRef.current = true;

            setNodes(backup.workflowState.nodes || []);
            setEdges(backup.workflowState.edges || []);
            if (backup.workflowState.viewport) {
              setViewport(backup.workflowState.viewport);
            }
            undoStackRef.current = backup.undoStack || [];
            redoStackRef.current = backup.redoStack || [];
            // Mark restored state as saved reference (use backup state, not server state!)
            lastSavedStateRef.current = JSON.stringify({
              nodes: backup.workflowState.nodes || [],
              edges: backup.workflowState.edges || [],
            });
            // Keep backup until explicitly saved

            // Update editor state after restore
            setTimeout(() => {
              updateEditorState();
            }, 100);
            return;
          } else {
            // Server is ahead or same - clear stale backup
            localStorage.removeItem(LOCAL_STORAGE_KEY);
          }
        } catch (e) {
          console.warn("Failed to parse backup:", e);
          localStorage.removeItem(LOCAL_STORAGE_KEY);
        }
      }

      // Load from server (server is ahead or no backup exists)
      setNodes(flow.nodes || []);
      setEdges(flow.edges || []);

      if (flow.viewport) {
        const { x = 0, y = 0, zoom = 1 } = flow.viewport;
        setViewport({ x, y, zoom });
      }

      // Mark initial state as saved
      lastSavedStateRef.current = JSON.stringify({
        nodes: flow.nodes || [],
        edges: flow.edges || [],
      });
      hasInitializedRef.current = true;
    } catch (e) {
      console.error("Failed to load workflow:", e);
    }
  }, [
    workflow.id,
    workflow.definition,
    workflow.updatedAt,
    setNodes,
    setEdges,
    setViewport,
    hasInitializedRef,
    updateEditorState,
  ]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Check if user is typing in an input field
      const target = event.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      ) {
        return;
      }

      const isMac = navigator.platform.toUpperCase().indexOf("MAC") >= 0;
      const ctrlKey = isMac ? event.metaKey : event.ctrlKey;

      // Ctrl+C - Copy
      if (ctrlKey && event.key === "c") {
        event.preventDefault();
        copy();
      }

      // Ctrl+V - Paste
      if (ctrlKey && event.key === "v") {
        event.preventDefault();
        pushToHistory();
        paste();
      }

      // Ctrl+D - Duplicate
      if (ctrlKey && event.key === "d") {
        event.preventDefault();
        pushToHistory();
        duplicate();
      }

      // Ctrl+Z - Undo
      if (ctrlKey && event.key === "z" && !event.shiftKey) {
        event.preventDefault();
        undo();
      }

      // Ctrl+Y or Ctrl+Shift+Z - Redo
      if (
        (ctrlKey && event.key === "y") ||
        (ctrlKey && event.shiftKey && event.key === "z")
      ) {
        event.preventDefault();
        redo();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [copy, paste, duplicate, pushToHistory, undo, redo]);

  // Custom nodes change handler - push to history on structural changes and apply helper lines
  const handleNodesChange = useCallback(
    (changes: NodeChange<AppNode>[]) => {
      const hasStructuralChange = changes.some(
        (change) => change.type === "remove" || change.type === "add",
      );

      if (hasStructuralChange && !isPublished) {
        pushToHistory();
      }

      // Apply helper line snapping during drag
      const modifiedChanges = applyHelperLinesToChanges(
        changes,
        nodes as Node[],
        (h, v) => {
          setHelperLineHorizontal(h);
          setHelperLineVertical(v);
        },
      );

      onNodesChange(modifiedChanges as NodeChange<AppNode>[]);
    },
    [onNodesChange, pushToHistory, isPublished, nodes],
  );

  // Custom edges change handler - push to history on structural changes
  const handleEdgesChange = useCallback(
    (changes: EdgeChange[]) => {
      const hasStructuralChange = changes.some(
        (change) => change.type === "remove" || change.type === "add",
      );

      if (hasStructuralChange && !isPublished) {
        pushToHistory();
      }

      onEdgesChange(changes);
    },
    [onEdgesChange, pushToHistory, isPublished],
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      if (isPublished) return;

      event.preventDefault();
      const tasktype = event.dataTransfer.getData("application/reactflow");
      if (typeof tasktype === undefined || !tasktype) return;

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      pushToHistory();

      const newNode = CreateFlowNode({
        nodetype: tasktype as TaskType,
        position,
      });
      setNodes((nds) => nds.concat(newNode));
    },
    [screenToFlowPosition, setNodes, pushToHistory, isPublished],
  );

  const onConnect = useCallback(
    (connection: Connection) => {
      if (isPublished) return;

      pushToHistory();

      setEdges((eds) => addEdge({ ...connection, animated: true }, eds));

      if (!connection.targetHandle) return;
      const node = nodes.find((nd) => nd.id === connection.target);
      if (!node) return;
      const nodeInputs = node.data.inputs;
      updateNodeData(node.id, {
        inputs: {
          ...nodeInputs,
          [connection.targetHandle]: "",
        },
      });
    },
    [nodes, setEdges, updateNodeData, pushToHistory, isPublished],
  );

  const isValidConnection = useCallback(
    (connection: Edge | Connection) => {
      if (connection.source === connection.target) return false;

      const source = nodes.find((n) => n.id === connection.source);
      const target = nodes.find((n) => n.id === connection.target);
      if (!source || !target) return false;

      const sourceTask =
        TaskRegistry[source.data.type as keyof typeof TaskRegistry];
      const targetTask =
        TaskRegistry[target.data.type as keyof typeof TaskRegistry];

      if (!sourceTask || !targetTask) return false;

      const output = sourceTask.outputs.find(
        (o: any) => o.name === connection.sourceHandle,
      );
      const input = targetTask.inputs.find(
        (i: any) => i.name === connection.targetHandle,
      );

      if (input?.type !== output?.type) {
        console.log("Invalid connection: type mismatch");
        return false;
      }

      // Allow connections within loop structures (loop-start outputs to anything in loop body)
      // The execution engine handles the loop flow, not the graph structure
      const isLoopStartType =
        source.data.type === TaskType.LOOP_START_ARRAY ||
        source.data.type === TaskType.LOOP_START_REPEAT ||
        source.data.type === TaskType.LOOP_START_UNTIL_CONDITION ||
        target.data.type === TaskType.LOOP_START_ARRAY ||
        target.data.type === TaskType.LOOP_START_REPEAT ||
        target.data.type === TaskType.LOOP_START_UNTIL_CONDITION;
      const isLoopRelated =
        isLoopStartType ||
        source.data.type === TaskType.LOOP_END ||
        target.data.type === TaskType.LOOP_END;

      // For non-loop connections, check for cycles as before
      if (!isLoopRelated) {
        const hasCycle = (node: AppNode, visited = new Set()) => {
          if (visited.has(node.id)) return false;
          visited.add(node.id);

          for (const outgoer of getOutgoers(node, nodes, edges)) {
            if (outgoer.id === connection.source) return true;
            if (hasCycle(outgoer, visited)) return true;
          }
        };

        const detectedCycle = hasCycle(target);
        return !detectedCycle;
      }

      return true;
    },
    [nodes, edges],
  );

  // Handle node drag end - clear helper lines and resolve collisions
  const onNodeDragStop = useCallback(
    (_event: React.MouseEvent, node: Node) => {
      if (isPublished) return;

      // Clear helper lines
      setHelperLineHorizontal(undefined);
      setHelperLineVertical(undefined);

      // Resolve collisions - push overlapping nodes apart
      const resolvedNodes = resolveCollisions(nodes as Node[], node.id, {
        margin: 20,
        maxIterations: 5,
      });

      // Update nodes if positions changed
      const hasChanges = resolvedNodes.some((n, i) => {
        const original = nodes[i];
        return (
          n.position.x !== original.position.x ||
          n.position.y !== original.position.y
        );
      });

      if (hasChanges) {
        pushToHistory();
        setNodes(resolvedNodes as AppNode[]);
      }
    },
    [nodes, isPublished, pushToHistory, setNodes],
  );

  return (
    <main className="h-full w-full bg-muted relative touch-manipulation">
      {nodes.length === 0 && <EmptyCanvasPlaceholder />}
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={handleNodesChange}
        onEdgesChange={handleEdgesChange}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        fitViewOptions={{ padding: 0.1 }}
        onDragOver={onDragOver}
        onDrop={onDrop}
        onConnect={onConnect}
        isValidConnection={isValidConnection}
        nodesDraggable={!isPublished}
        nodesConnectable={!isPublished}
        elementsSelectable={!isPublished}
        selectionOnDrag={!isPublished && isSelectionMode}
        panOnDrag={isPublished ? true : isSelectionMode ? [1, 2] : true}
        selectionMode={SelectionMode.Partial}
        multiSelectionKeyCode={["Shift", "Meta"]}
        autoPanOnConnect
        minZoom={0.2}
        autoPanOnNodeDrag
        snapToGrid
        snapGrid={[20, 20]}
        onNodeDragStop={onNodeDragStop}
      >
        <LoopContainers />
        <Background />
        <Controls position="top-left" fitViewOptions={{ padding: 0.1 }}>
          {!isPublished && (
            <ControlButton
              onClick={() => setIsSelectionMode(!isSelectionMode)}
              title={
                isSelectionMode
                  ? "Pan mode (drag canvas)"
                  : "Selection mode (drag to select)"
              }
              aria-label={
                isSelectionMode
                  ? "Switch to pan mode"
                  : "Switch to selection mode"
              }
            >
              {isSelectionMode ? (
                <Hand className="size-4" />
              ) : (
                <Pointer className="size-4" />
              )}
            </ControlButton>
          )}
        </Controls>
        <MiniMap
          nodeColor={(node) => getMinimapNodeColor(node, isDarkMode)}
          nodeStrokeWidth={3}
          nodeBorderRadius={4}
          className="dark:!bg-zinc-900"
          {...(mounted && {
            maskColor: isDarkMode
              ? "rgba(0, 0, 0, 0.7)"
              : "rgba(255, 255, 255, 0.75)",
          })}
        />
        <HelperLinesRenderer
          horizontal={helperLineHorizontal}
          vertical={helperLineVertical}
        />
      </ReactFlow>

      <div className="absolute bottom-2 left-2 z-10 bg-card/90 backdrop-blur-sm border rounded-md px-2 py-1 text-xs font-medium text-muted-foreground shadow-sm">
        {zoomPercentage}%
      </div>

      <div className="absolute top-2 right-2 z-10">
        <div className="flex gap-1.5 sm:gap-3 items-center shrink-0">
          <ShareWorkflowButton
            workflowId={workflow.id}
            isPublic={workflow.isPublic}
            shareToken={workflow.shareToken}
          />

          {isPublished ? (
            <UnpublishWorkflowButton workflowId={workflow.id} />
          ) : (
            <PublishWorkflowButton workflowId={workflow.id} />
          )}
        </div>
      </div>
    </main>
  );
};

export default WorkflowEditorCanvas;
