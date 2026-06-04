import { useContext } from "react";
import { NodeMinimizeContext } from "../ui/components/node-minimize-context";

export const useNodeMinimize = () => {
  const context = useContext(NodeMinimizeContext);
  if (!context) {
    throw new Error(
      "useNodeMinimize must be used within a NodeMinimizeContextProvider"
    );
  }

  return context;
};
