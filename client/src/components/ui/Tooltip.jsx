import { useId } from "react";

// <Tooltip text="Order ID is on your invoice"><button>?</button></Tooltip>
export default function Tooltip({ text, children }) {
  const id = useId();
  return (
    <span className="group relative inline-flex" aria-describedby={id}>
      {children}
      <span
        id={id}
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-40 mb-2 hidden w-max max-w-[240px] -translate-x-1/2 rounded-input bg-ink px-3 py-2 text-xs text-page shadow-s2 group-focus-within:block group-hover:block"
      >
        {text}
      </span>
    </span>
  );
}