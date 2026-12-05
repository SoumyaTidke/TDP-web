import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";

// items = [{ id: "a", title: "Right to ...", meta: "Last reviewed: 1 Dec 2026", children: <p>..</p> }]
export default function Accordion({ items }) {
  const [openIds, setOpenIds] = useState([]);
  const base = useId();

  const toggle = (id) =>
    setOpenIds((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]));

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const open = openIds.includes(item.id);
        const panelId = `${base}-${item.id}`;
        return (
          <div key={item.id} className="card overflow-hidden !p-0">
            <h3>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => toggle(item.id)}
                className="flex min-h-[56px] w-full items-center justify-between gap-3 px-5 py-3 text-left font-heading font-semibold"
              >
                <span>{item.title}</span>
                <ChevronDown
                  size={20}
                  aria-hidden="true"
                  className={`shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
                />
              </button>
            </h3>
            <div id={panelId} hidden={!open} className="border-t border-line px-5 py-4">
              {item.meta && <p className="mb-2 text-xs text-muted">{item.meta}</p>}
              {item.children}
            </div>
          </div>
        );
      })}
    </div>
  );
}