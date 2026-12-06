import Skeleton from "../../components/ui/Skeleton";
import { useApi } from "../../lib/useApi";

export default function AdminFeedback() {
  const { data, error, loading } = useApi("/admin/feedback");
  if (loading && !data) return <Skeleton className="h-24 w-full" />;
  if (error) return <p role="alert" className="text-danger">{error}</p>;
  if (data.items.length === 0) return <p className="text-muted">No feedback yet.</p>;

  return (
    <ul className="space-y-3">
      {data.items.map((f) => (
        <li key={f.id} className="card space-y-1">
          <p className="flex flex-wrap items-center gap-2 text-sm text-muted">
            {new Date(f.createdAt).toLocaleString("en-IN")}
            <span className="rounded-full bg-primary/15 px-2 py-0.5 text-xs font-semibold text-primary">
              {f.signedIn ? "Signed-in user" : "Guest"}
            </span>
            {f.page && <span>· {f.page}</span>}
          </p>
          <p className="whitespace-pre-wrap break-words">{f.message}</p>
        </li>
      ))}
    </ul>
  );
}