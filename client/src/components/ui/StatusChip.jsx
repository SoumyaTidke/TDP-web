const styles = {
  Draft: "bg-muted/15 text-muted",
  Sent: "bg-primary/15 text-primary",
  Escalated: "bg-warning/25 text-ink",
  Resolved: "bg-success/15 text-success",
};

export default function StatusChip({ status }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
        styles[status] || styles.Draft
      }`}
    >
      {status}
    </span>
  );
}