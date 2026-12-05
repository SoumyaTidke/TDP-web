import { createContext, useContext } from "react";

export const CasesContext = createContext(null);

export function useCases() {
  const ctx = useContext(CasesContext);
  if (!ctx) throw new Error("useCases must be used inside <CasesProvider>");
  return ctx;
}