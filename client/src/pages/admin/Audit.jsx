import DataTable from "../../components/ui/DataTable";
import Skeleton from "../../components/ui/Skeleton";
import { useApi } from "../../lib/useApi";

const columns = [
  { key: "createdAt", label: "Time", render: (r) => new Date(r.createdAt).toLocaleString("en-IN") },
  { key: "userId", label: "User", render: (r) => (r.userId ? `#${r.userId}` : "-") },
  { key: "action", label: "Action" },
  { key: "detail", label: "Detail", render: (r) => r.detail || "-" },
];

export default function AdminAudit() {
  const { data, error, loading } = useApi("/admin/audit");
  if (loading && !data) return <Skeleton className="h-24 w-full" />;
  if (error) return <p role="alert" className="text-danger">{error}</p>;
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted">The latest 200 actions. Passwords and draft text are never logged.</p>
      <DataTable columns={columns} rows={data.items} emptyText="No audit entries yet." />
    </div>
  );
}