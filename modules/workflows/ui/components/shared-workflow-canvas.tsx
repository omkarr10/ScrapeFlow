"use client";

import React, { useEffect, useState, useMemo } from "react";
import { AppNode, getMinimapNodeColor } from "../../types";
import {
  Background,
  Controls,
  Edge,
  MiniMap,
  ReactFlow,
  useEdgesState,
  useNodesState,
  useReactFlow,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useTheme } from "next-themes";
import { NodeComponent } from "./editor-page/canvas_nodes/node-components";
import { DeletableEdge } from "./editor-page/canvas_nodes/deletable-edge";
import LoopContainers from "./editor-page/loop-containers";

const nodeTypes = {
  ScrapeFlowNode: NodeComponent,
};

const edgeTypes = {
  default: DeletableEdge,
};

interface Props {
  nodes: AppNode[];
  edges: Edge[];
  viewport?: { x: number; y: number; zoom: number };
}

const SharedWorkflowCanvas = ({
  nodes: initialNodes,
  edges: initialEdges,
  viewport,
}: Props) => {
  const [nodes, setNodes] = useNodesState<AppNode>([]);
  const [edges, setEdges] = useEdgesState<Edge>([]);
  const { setViewport, fitView } = useReactFlow();
  const { resolvedTheme } = useTheme();

  const zoomPercentage = Math.round(viewport?.zoom ? viewport.zoom * 100 : 100);

  // Defer theme to client to avoid hydration mismatch
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  const isDarkMode = mounted && resolvedTheme === "dark";

  // Load nodes and edges
  useEffect(() => {
    setNodes(initialNodes);
    setEdges(initialEdges);

    // Apply viewport or fit view
    if (viewport) {
      setTimeout(() => {
        setViewport(viewport);
      }, 100);
    } else {
      setTimeout(() => {
        fitView({ padding: 0.2 });
      }, 100);
    }
  }, [
    initialNodes,
    initialEdges,
    viewport,
    setNodes,
    setEdges,
    setViewport,
    fitView,
  ]);

  return (
    <div className="w-full h-full relative">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        nodesDraggable={false}
        nodesConnectable={false}
        nodesFocusable={false}
        edgesFocusable={false}
        elementsSelectable={false}
        panOnDrag={true}
        zoomOnScroll={true}
        fitView={!viewport}
        minZoom={0.2}
        proOptions={{ hideAttribution: true }}
        className="pointer-events-auto [&_.react-flow__node]:pointer-events-none"
      >
        <LoopContainers />
        <Background />
        <Controls showInteractive={false} position="top-left" />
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
      </ReactFlow>
      <div className="absolute bottom-2 left-2 z-10 bg-card/90 backdrop-blur-sm border rounded-md px-2 py-1 text-xs font-medium text-muted-foreground shadow-sm">
        {zoomPercentage}%
      </div>
    </div>
  );
};

export default SharedWorkflowCanvas;
