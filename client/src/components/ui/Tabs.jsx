
import { useId, useState } from "react";

// tabs = [{ label: "Draft", content: <div>...</div> }, ...]
// Keyboard: Left/Right arrows move between tabs.
export default function Tabs({ tabs, initial = 0 }) {
  const [active, setActive] = useState(initial);
  const base = useId();

  function onKeyDown(e) {
    let next;

    if (e.key === "ArrowRight") {
      next = (active + 1) % tabs.length;
    } else if (e.key === "ArrowLeft") {
      next = (active - 1 + tabs.length) % tabs.length;
    } else {
      return;
    }

    e.preventDefault();
    setActive(next);
    document.getElementById(`${base}-tab-${next}`)?.focus();
  }

  return (
    <div>
      <div
        role="tablist"
        onKeyDown={onKeyDown}
        className="flex gap-1 overflow-x-auto border-b border-line"
      >
        {tabs.map((t, i) => (
          <button
            key={t.label}
            id={`${base}-tab-${i}`}
            type="button"
            role="tab"
            aria-selected={active === i}
            aria-controls={`${base}-panel-${i}`}
            tabIndex={active === i ? 0 : -1}
            onClick={() => setActive(i)}
            className={`min-h-[44px] whitespace-nowrap border-b-2 px-4 font-semibold ${
              active === i
                ? "border-primary text-primary"
                : "border-transparent text-muted hover:text-ink"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t, i) => (
        <div
          key={t.label}
          id={`${base}-panel-${i}`}
          role="tabpanel"
          aria-labelledby={`${base}-tab-${i}`}
          hidden={active !== i}
          className="pt-5"
        >
          {t.content}
        </div>
      ))}
    </div>
  );
}
