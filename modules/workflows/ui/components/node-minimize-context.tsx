"use client"


import React, {
  createContext,
  Dispatch,
  ReactNode,
  SetStateAction,
  useState,
  useCallback,
} from "react";

interface Props {
  children: ReactNode;
}

type NodeMinimizeContextType = {
  minimizedNodes: Set<string>;
  setMinimizedNodes: Dispatch<SetStateAction<Set<string>>>;
  toggleMinimize: (nodeId: string) => void;
  isMinimized: (nodeId: string) => boolean;
};

export const NodeMinimizeContext =
  createContext<NodeMinimizeContextType | null>(null);

export const NodeMinimizeContextProvider = ({ children }: Props) => {
  const [minimizedNodes, setMinimizedNodes] = useState<Set<string>>(new Set());

  const toggleMinimize = useCallback((nodeId: string) => {
    setMinimizedNodes((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(nodeId)) {
        newSet.delete(nodeId);
      } else {
        newSet.add(nodeId);
      }
      return newSet;
    });
  }, []);

  const isMinimized = useCallback(
    (nodeId: string) => minimizedNodes.has(nodeId),
    [minimizedNodes]
  );

  return (
    <NodeMinimizeContext.Provider
      value={{ minimizedNodes, setMinimizedNodes, toggleMinimize, isMinimized }}
    >
      {children}
    </NodeMinimizeContext.Provider>
  );
};
