import { useCallback, useState } from "react";
import { CheckCircle2, Info, XCircle } from "lucide-react";
import { ToastContext } from "./toastContext";

const icons = {
  success: <CheckCircle2 size={20} className="text-success" aria-hidden="true" />,
  error: <XCircle size={20} className="text-danger" aria-hidden="true" />,
  info: <Info size={20} className="text-primary" aria-hidden="true" />,
};

export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const toast = useCallback((message, type = "info") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      {/* bottom-20 keeps toasts above the mobile bottom tab bar */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-20 z-50 flex flex-col items-center gap-2 lg:bottom-6"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-input border border-line bg-surface p-3 shadow-s3"
          >
            {icons[t.type] || icons.info}
            <span className="text-sm font-medium">{t.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}