import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";

// items = [{ label: "Home", to: "/" }, { label: "Rights" }]  (last one has no "to")
export default function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4 text-sm">
      <ol className="flex flex-wrap items-center gap-1 text-muted">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={item.label} className="flex items-center gap-1">
              {last || !item.to ? (
                <span aria-current={last ? "page" : undefined} className="font-medium text-ink">
                  {item.label}
                </span>
              ) : (
                <Link to={item.to} className="text-primary underline">
                  {item.label}
                </Link>
              )}
              {!last && <ChevronRight size={14} aria-hidden="true" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}