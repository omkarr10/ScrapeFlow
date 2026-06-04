import { Node } from "@xyflow/react";

interface CollisionOptions {
  margin?: number;
  maxIterations?: number;
}

interface NodeBounds {
  id: string;
  left: number;
  right: number;
  top: number;
  bottom: number;
  width: number;
  height: number;
}

/**
 * Get bounds of a node including position and dimensions
 */
function getNodeBounds(node: Node): NodeBounds {
  const width = node.measured?.width ?? node.width ?? 200;
  const height = node.measured?.height ?? node.height ?? 100;

  return {
    id: node.id,
    left: node.position.x,
    right: node.position.x + width,
    top: node.position.y,
    bottom: node.position.y + height,
    width,
    height,
  };
}

/**
 * Check if two node bounds overlap
 */
function boundsOverlap(a: NodeBounds, b: NodeBounds, margin = 0): boolean {
  return !(
    a.right + margin <= b.left ||
    a.left - margin >= b.right ||
    a.bottom + margin <= b.top ||
    a.top - margin >= b.bottom
  );
}

/**
 * Detect and resolve collisions between nodes
 * Returns new positions for nodes that need to move
 */
export function resolveCollisions<T extends Node>(
  nodes: T[],
  draggedNodeId: string,
  options: CollisionOptions = {},
): T[] {
  const { margin = 20, maxIterations = 10 } = options;

  const draggedNode = nodes.find((n) => n.id === draggedNodeId);
  if (!draggedNode) return nodes;

  const draggedBounds = getNodeBounds(draggedNode);
  const updatedNodes = [...nodes];

  // Find all overlapping nodes
  for (let i = 0; i < maxIterations; i++) {
    let hasCollision = false;

    for (let j = 0; j < updatedNodes.length; j++) {
      const node = updatedNodes[j];
      if (node.id === draggedNodeId) continue;

      const nodeBounds = getNodeBounds(node);

      if (boundsOverlap(draggedBounds, nodeBounds, margin)) {
        hasCollision = true;

        // Calculate push direction - move the other node away from dragged node
        const overlapX =
          Math.min(draggedBounds.right, nodeBounds.right) -
          Math.max(draggedBounds.left, nodeBounds.left);
        const overlapY =
          Math.min(draggedBounds.bottom, nodeBounds.bottom) -
          Math.max(draggedBounds.top, nodeBounds.top);

        // Determine push direction based on centers
        const dragCenterX = draggedBounds.left + draggedBounds.width / 2;
        const dragCenterY = draggedBounds.top + draggedBounds.height / 2;
        const nodeCenterX = nodeBounds.left + nodeBounds.width / 2;
        const nodeCenterY = nodeBounds.top + nodeBounds.height / 2;

        // Push in the direction with less overlap
        let newX = node.position.x;
        let newY = node.position.y;

        if (overlapX < overlapY) {
          // Push horizontally
          if (nodeCenterX > dragCenterX) {
            newX = node.position.x + overlapX + margin;
          } else {
            newX = node.position.x - overlapX - margin;
          }
        } else {
          // Push vertically
          if (nodeCenterY > dragCenterY) {
            newY = node.position.y + overlapY + margin;
          } else {
            newY = node.position.y - overlapY - margin;
          }
        }

        updatedNodes[j] = {
          ...node,
          position: { x: newX, y: newY },
        };
      }
    }

    if (!hasCollision) break;
  }

  return updatedNodes;
}

/**
 * Check if a node collides with any other nodes
 */
export function hasCollision<T extends Node>(
  nodes: T[],
  nodeId: string,
  margin = 0,
): boolean {
  const targetNode = nodes.find((n) => n.id === nodeId);
  if (!targetNode) return false;

  const targetBounds = getNodeBounds(targetNode);

  return nodes.some((node) => {
    if (node.id === nodeId) return false;
    const nodeBounds = getNodeBounds(node);
    return boundsOverlap(targetBounds, nodeBounds, margin);
  });
}
