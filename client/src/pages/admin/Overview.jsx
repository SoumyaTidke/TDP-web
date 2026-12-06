import Skeleton from "../../components/ui/Skeleton";
import { useApi } from "../../lib/useApi";

export default function AdminOverview() {
  const { data, error, loading } = useApi("/admin/overview");
  if (loading && !data) return <Skeleton className="h-24 w-full" />;
  if (error) return <p role="alert" className="text-danger">{error}</p>;

  const cards = [
    { label: "Content cards", value: data.cards },
    { label: "Review due", value: data.staleCards, warn: data.staleCards > 0 },
    { label: "Feedback messages", value: data.feedback },
  ];
  if (data.users !== undefined) {
    cards.push({ label: "Users", value: data.users }, { label: "Cases", value: data.cases });
  }

  return (
    <section aria-label="Overview" className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
      {cards.map((c) => (
        <div key={c.label} className={`card ${c.warn ? "border-warning" : ""}`}>
          <p className="text-3xl font-extrabold text-primary">{c.value}</p>
          <p className="text-sm text-muted">{c.label}</p>
        </div>
      ))}
    </section>
  );
}