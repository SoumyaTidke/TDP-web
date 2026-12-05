import { useTranslation } from "react-i18next";

// info = result of deadlineInfo(case) or null
export default function DeadlineBadge({ info }) {
  const { t } = useTranslation();
  if (!info) return <span className="text-muted">-</span>;

  const { days } = info;
  let text;
  let cls;
  if (days < 0) {
    text = t("dash.overdue", { n: Math.abs(days) });
    cls = "bg-danger/15 text-danger";
  } else if (days === 0) {
    text = t("dash.dueToday");
    cls = "bg-warning/25 text-ink";
  } else {
    text = t("dash.daysLeft", { n: days });
    cls = days <= 3 ? "bg-warning/25 text-ink" : "bg-primary/15 text-primary";
  }

  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${cls}`}>{text}</span>
  );
}