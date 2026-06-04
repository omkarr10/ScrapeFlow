"use client";

import React from "react";
import { Node, NodeChange, NodePositionChange, useStore } from "@xyflow/react";

interface HelperLinesProps {
  horizontal?: number;
  vertical?: number;
}

/**
 * Renders helper lines for node alignment during drag
 * Uses viewport transform from React Flow store for proper positioning
 */
export const HelperLinesRenderer = ({
  horizontal,
  vertical,
}: HelperLinesProps) => {
  const transform = useStore((state) => state.transform);
  const [tx, ty, zoom] = transform;

  if (horizontal === undefined && vertical === undefined) {
    return null;
  }

  return (
    <svg
      className="react-flow__helper-lines pointer-events-none"
      style={{
        position: "absolute",
        width: "100%",
        height: "100%",
        top: 0,
        left: 0,
        zIndex: 1000,
      }}
    >
      {horizontal !== undefined && (
        <line
          x1="0%"
          y1={horizontal * zoom + ty}
          x2="100%"
          y2={horizontal * zoom + ty}
          stroke="#22c55e"
          strokeWidth={2}
          strokeDasharray="5 5"
        />
      )}
      {vertical !== undefined && (
        <line
          x1={vertical * zoom + tx}
          y1="0%"
          x2={vertical * zoom + tx}
          y2="100%"
          stroke="#22c55e"
          strokeWidth={2}
          strokeDasharray="5 5"
        />
      )}
    </svg>
  );
};

export interface HelperLineResult {
  horizontal?: number;
  vertical?: number;
  snapX?: number;
  snapY?: number;
}

const SNAP_THRESHOLD = 8;

/**
 * Get helper line positions based on a dragging node position
 */
export function getHelperLines(
  position: { x: number; y: number },
  nodeWidth: number,
  nodeHeight: number,
  nodes: Node[],
  excludeId: string,
): HelperLineResult {
  const result: HelperLineResult = {
    horizontal: undefined,
    vertical: undefined,
    snapX: undefined,
    snapY: undefined,
  };

  const draggingBounds = {
    left: position.x,
    right: position.x + nodeWidth,
    centerX: position.x + nodeWidth / 2,
    top: position.y,
    bottom: position.y + nodeHeight,
    centerY: position.y + nodeHeight / 2,
  };

  let minDistH = SNAP_THRESHOLD;
  let minDistV = SNAP_THRESHOLD;

  for (const node of nodes) {
    if (node.id === excludeId) continue;

    const w = node.measured?.width ?? node.width ?? 200;
    const h = node.measured?.height ?? node.height ?? 100;

    const bounds = {
      left: node.position.x,
      right: node.position.x + w,
      centerX: node.position.x + w / 2,
      top: node.position.y,
      bottom: node.position.y + h,
      centerY: node.position.y + h / 2,
    };

    // Vertical line checks (x-axis alignment)
    const vChecks = [
      { pos: draggingBounds.left, target: bounds.left, snapTo: bounds.left },
      { pos: draggingBounds.left, target: bounds.right, snapTo: bounds.right },
      {
        pos: draggingBounds.right,
        target: bounds.left,
        snapTo: bounds.left - nodeWidth,
      },
      {
        pos: draggingBounds.right,
        target: bounds.right,
        snapTo: bounds.right - nodeWidth,
      },
      {
        pos: draggingBounds.centerX,
        target: bounds.centerX,
        snapTo: bounds.centerX - nodeWidth / 2,
      },
    ];

    for (const check of vChecks) {
      const dist = Math.abs(check.pos - check.target);
      if (dist < minDistV) {
        minDistV = dist;
        result.vertical = check.target;
        result.snapX = check.snapTo;
      }
    }

    // Horizontal line checks (y-axis alignment)
    const hChecks = [
      { pos: draggingBounds.top, target: bounds.top, snapTo: bounds.top },
      { pos: draggingBounds.top, target: bounds.bottom, snapTo: bounds.bottom },
      {
        pos: draggingBounds.bottom,
        target: bounds.top,
        snapTo: bounds.top - nodeHeight,
      },
      {
        pos: draggingBounds.bottom,
        target: bounds.bottom,
        snapTo: bounds.bottom - nodeHeight,
      },
      {
        pos: draggingBounds.centerY,
        target: bounds.centerY,
        snapTo: bounds.centerY - nodeHeight / 2,
      },
    ];

    for (const check of hChecks) {
      const dist = Math.abs(check.pos - check.target);
      if (dist < minDistH) {
        minDistH = dist;
        result.horizontal = check.target;
        result.snapY = check.snapTo;
      }
    }
  }

  return result;
}

/**
 * Apply helper lines to node changes - modifies position changes to snap to guides
 */
export function applyHelperLinesToChanges(
  changes: NodeChange[],
  nodes: Node[],
  setHelperLines: (h?: number, v?: number) => void,
): NodeChange[] {
  // Find position changes that are dragging
  const positionChange = changes.find(
    (c): c is NodePositionChange =>
      c.type === "position" && c.dragging === true && c.position !== undefined,
  );

  if (!positionChange || !positionChange.position) {
    // Clear helper lines when not dragging
    setHelperLines(undefined, undefined);
    return changes;
  }

  const node = nodes.find((n) => n.id === positionChange.id);
  if (!node) return changes;

  const nodeWidth = node.measured?.width ?? node.width ?? 200;
  const nodeHeight = node.measured?.height ?? node.height ?? 100;

  const helperLines = getHelperLines(
    positionChange.position,
    nodeWidth,
    nodeHeight,
    nodes,
    positionChange.id,
  );

  // Update helper line display
  setHelperLines(helperLines.horizontal, helperLines.vertical);

  // Apply snapping if within threshold
  if (helperLines.snapX !== undefined || helperLines.snapY !== undefined) {
    return changes.map((change) => {
      if (
        change.type === "position" &&
        change.id === positionChange.id &&
        change.position
      ) {
        return {
          ...change,
          position: {
            x: helperLines.snapX ?? change.position.x,
            y: helperLines.snapY ?? change.position.y,
          },
        };
      }
      return change;
    });
  }

  return changes;
}

export default HelperLinesRenderer;
