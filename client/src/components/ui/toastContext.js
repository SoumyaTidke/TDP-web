import { createContext, useContext } from "react";

export const ToastContext = createContext(null);

// Use inside any component:  const toast = useToast();  toast("Saved!", "success");
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
  return ctx;
}
