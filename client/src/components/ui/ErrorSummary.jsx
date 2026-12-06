import { forwardRef } from "react";
import { useTranslation } from "react-i18next";

// items = [{ name, label, message }]  onPick(name) moves focus to that field
const ErrorSummary = forwardRef(function ErrorSummary({ items, onPick }, ref) {
  const { t } = useTranslation();
  if (items.length === 0) return null;
  return (
    <div ref={ref} tabIndex={-1} className="rounded-card border border-danger bg-danger/10 p-4 outline-none">
      <h2 className="mb-2 font-heading text-lg font-bold text-danger">
        {t("s10.errorSummary", { count: items.length })}
      </h2>
      <ul className="list-disc space-y-1 pl-5">
        {items.map((i) => (
          <li key={i.name}>
            <button type="button" onClick={() => onPick(i.name)} className="text-left font-semibold underline">
              {i.label}: {i.message}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
});

export default ErrorSummary;