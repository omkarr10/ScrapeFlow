"use client";

import React, { useMemo } from "react";
import { useReactFlow, useStore } from "@xyflow/react";
import { AppNode, TaskType } from "../../../types";
import { detectLoopStructures } from "../../../lib/execution-plan";

/**
 * Light background colors per loop type.
 * Uses CSS custom properties / Tailwind-like color values.
 */
const LOOP_COLORS: Record<
  string,
  { bg: string; border: string; label: string }
> = {
  [TaskType.LOOP_START_ARRAY]: {
    bg: "rgba(34, 211, 238, 0.08)", // cyan-400/8%
    border: "rgba(34, 211, 238, 0.35)", // cyan-400/35%
    label: "Loop (Array)",
  },
  [TaskType.LOOP_START_REPEAT]: {
    bg: "rgba(34, 211, 238, 0.08)",
    border: "rgba(34, 211, 238, 0.35)",
    label: "Loop (Repeat)",
  },
  [TaskType.LOOP_START_UNTIL_CONDITION]: {
    bg: "rgba(34, 211, 238, 0.08)",
    border: "rgba(34, 211, 238, 0.35)",
    label: "Loop (Until Condition)",
  },
};

const PADDING = 40;
const NODE_WIDTH = 420; // Approximate node width in flow coordinates
const NODE_HEIGHT = 100; // Approximate node height in flow coordinates

interface LoopContainerData {
  id: string;
  loopType: TaskType;
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  bg: string;
  border: string;
}

/**
 * LoopContainers renders translucent rounded rectangles behind nodes
 * that belong to a loop. It is purely visual — no execution impact.
 *
 * Rendered inside <ReactFlow> as a child so it participates in the
 * viewport transform automatically via useStore.
 */
const LoopContainers = () => {
  const { getNodes, getEdges } = useReactFlow();

  // Subscribe to node position changes so we recalculate on drag
  const nodesChangeToken = useStore((state) =>
    state.nodes
      .map(
        (n: any) =>
          `${n.id}:${n.position?.x ?? 0},${n.position?.y ?? 0}:${n.measured?.width ?? 0},${n.measured?.height ?? 0}`,
      )
      .join("|"),
  );

  // Subscribe to edge changes so we recalculate when connections change
  const edgesChangeToken = useStore((state) =>
    state.edges.map((e: any) => `${e.source}-${e.target}`).join("|"),
  );

  const containers = useMemo((): LoopContainerData[] => {
    const nodes = getNodes() as AppNode[];
    const edges = getEdges();

    if (nodes.length === 0) return [];

    const loops = detectLoopStructures(nodes, edges);
    const result: LoopContainerData[] = [];

    for (const [startId, loopInfo] of loops) {
      // Collect all node IDs in the loop (start + body + end)
      const allIds = [loopInfo.startNodeId, ...loopInfo.bodyNodeIds];
      // bodyNodeIds already includes end node from detectLoopStructures

      const loopNodes = nodes.filter((n) => allIds.includes(n.id));
      if (loopNodes.length === 0) continue;

      // Compute bounding box
      let minX = Infinity,
        minY = Infinity,
        maxX = -Infinity,
        maxY = -Infinity;

      for (const node of loopNodes) {
        const x = node.position?.x ?? 0;
        const y = node.position?.y ?? 0;
        const w = (node as any).measured?.width ?? NODE_WIDTH;
        const h = (node as any).measured?.height ?? NODE_HEIGHT;

        minX = Math.min(minX, x);
        minY = Math.min(minY, y);
        maxX = Math.max(maxX, x + w);
        maxY = Math.max(maxY, y + h);
      }

      const startNode = nodes.find((n) => n.id === startId);
      const loopType = startNode?.data.type ?? TaskType.LOOP_START_ARRAY;
      const colors =
        LOOP_COLORS[loopType] || LOOP_COLORS[TaskType.LOOP_START_ARRAY];

      result.push({
        id: startId,
        loopType,
        label: colors.label,
        x: minX - PADDING,
        y: minY - PADDING,
        width: maxX - minX + PADDING * 2,
        height: maxY - minY + PADDING * 2,
        bg: colors.bg,
        border: colors.border,
      });
    }

    return result;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodesChangeToken, edgesChangeToken, getNodes, getEdges]);

  // Get viewport transform from store to position containers correctly
  const transform = useStore((state) => state.transform);

  if (containers.length === 0) return null;

  return (
    <svg
      className="pointer-events-none absolute inset-0"
      style={{
        zIndex: -1,
        overflow: "visible",
      }}
    >
      <g
        transform={`translate(${transform[0]}, ${transform[1]}) scale(${transform[2]})`}
      >
        {containers.map((container) => (
          <g key={container.id}>
            <rect
              x={container.x}
              y={container.y}
              width={container.width}
              height={container.height}
              rx={12}
              ry={12}
              fill={container.bg}
              stroke={container.border}
              strokeWidth={1.5}
              strokeDasharray="6 3"
            />
            <text
              x={container.x + 12}
              y={container.y + 18}
              fontSize={12}
              fontWeight={500}
              fill="rgba(34, 211, 238, 0.7)"
              fontFamily="system-ui, sans-serif"
            >
              {container.label}
            </text>
          </g>
        ))}
      </g>
    </svg>
  );
};

export default LoopContainers;
