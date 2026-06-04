import { useCallback, useRef } from "react";
import { useReactFlow, Node, Edge } from "@xyflow/react";
import { AppNode } from "@/modules/workflows/types";

export const useWorkflowClipboard = () => {
  const { getNodes, getEdges, setNodes, setEdges } = useReactFlow();
  const clipboardRef = useRef<{ nodes: AppNode[]; edges: Edge[] } | null>(null);

  // Copy selected nodes
  const copy = useCallback(() => {
    const nodes = getNodes();
    const edges = getEdges();
    const selectedNodes = nodes.filter((node) => node.selected) as AppNode[];

    if (selectedNodes.length === 0) {
      return;
    }

    // Get edges that connect selected nodes
    const selectedNodeIds = new Set(selectedNodes.map((n) => n.id));
    const selectedEdges = edges.filter(
      (edge) =>
        selectedNodeIds.has(edge.source) && selectedNodeIds.has(edge.target)
    );

    clipboardRef.current = {
      nodes: selectedNodes,
      edges: selectedEdges,
    };
  }, [getNodes, getEdges]);

  // Paste copied nodes
  const paste = useCallback(() => {
    if (!clipboardRef.current) {
      return;
    }

    const { nodes: copiedNodes, edges: copiedEdges } = clipboardRef.current;
    const currentNodes = getNodes();
    const currentEdges = getEdges();

    // Create mapping of old IDs to new IDs
    const idMap = new Map<string, string>();
    const newNodes: AppNode[] = copiedNodes.map((node) => {
      const newId = `${node.data.type}-${Date.now()}-${Math.random()
        .toString(36)
        .substring(7)}`;
      idMap.set(node.id, newId);

      return {
        ...node,
        id: newId,
        selected: true,
        position: {
          x: node.position.x + 50, // Offset pasted nodes
          y: node.position.y + 50,
        },
      };
    });

    // Update edges to use new node IDs
    const newEdges: Edge[] = copiedEdges.map((edge) => ({
      ...edge,
      id: `${idMap.get(edge.source)}-${idMap.get(edge.target)}`,
      source: idMap.get(edge.source)!,
      target: idMap.get(edge.target)!,
    }));

    // Deselect all current nodes
    const updatedCurrentNodes = currentNodes.map((node) => ({
      ...node,
      selected: false,
    }));

    setNodes([...updatedCurrentNodes, ...newNodes]);
    setEdges([...currentEdges, ...newEdges]);
  }, [getNodes, getEdges, setNodes, setEdges]);

  // Duplicate selected nodes (copy + paste in one action)
  const duplicate = useCallback(() => {
    copy();
    setTimeout(() => paste(), 10);
  }, [copy, paste]);

  return {
    copy,
    paste,
    duplicate,
    hasClipboard: clipboardRef.current !== null,
  };
};
