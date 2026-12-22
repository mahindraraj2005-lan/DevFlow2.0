import { createContext, useContext } from "react";

export const DevFlowContext = createContext(null);

export function useDevFlow() {
  const ctx = useContext(DevFlowContext);
  if (!ctx) {
    throw new Error("useDevFlow must be used inside DevFlowProvider");
  }
  return ctx;
}
