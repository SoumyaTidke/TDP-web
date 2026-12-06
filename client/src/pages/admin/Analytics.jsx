import BarChart from "../../components/ui/BarChart";
import Skeleton from "../../components/ui/Skeleton";
import { useApi } from "../../lib/useApi";

const LABELS = {
  wizard_started: "Wizard started",
  draft_created: "Drafts created",
  registered: "Accounts created",
  case_created: "Cases saved",
  quiz_finished: "Quiz finished",
};

export default function AdminAnalytics() {
  const { data, error, loading } = useApi("/admin/analytics");
  if (loading && !data) return <Skeleton className="h-40 w-full" />;
  if (error) return <p role="alert" className="text-danger">{error}</p>;

  const max = Math.max(1, ...data.events.map((e) => e.count));

  return (
    <div className="space-y-8">
      <p className="text-sm text-muted">Anonymous counts only. No names, emails or IP addresses are stored with these events.</p>

      <section className="card">
        <BarChart
          title="All events per day (last 14 days)"
          data={data.days.map((d) => ({ label: d.date.slice(5), value: d.count }))}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Totals</h2>
        <ul className="space-y-2">
          {data.events.map((e) => (
            <li key={e.name} className="card !py-3">
              <div className="mb-1 flex justify-between text-sm">
                <span className="font-semibold">{LABELS[e.name] || e.name}</span>
                <span>{e.count}</span>
              </div>
              <div className="h-2 rounded-full bg-line" aria-hidden="true">
                <div className="h-2 rounded-full bg-primary" style={{ width: `${(e.count / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Cases by status</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {Object.entries(data.cases).map(([status, n]) => (
            <div key={status} className="card">
              <p className="text-3xl font-extrabold text-primary">{n}</p>
              <p className="text-sm text-muted">{status}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}