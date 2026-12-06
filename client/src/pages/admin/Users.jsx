import DataTable from "../../components/ui/DataTable";
import Skeleton from "../../components/ui/Skeleton";
import { fmtDate } from "../../lib/caseUtils";
import { useApi } from "../../lib/useApi";

const columns = [
  { key: "name", label: "Name" },
  { key: "email", label: "Email" },
  { key: "role", label: "Role" },
  { key: "consent", label: "Saved drafts", render: (r) => (r.consent ? "On" : "Off") },
  { key: "cases", label: "Cases" },
  { key: "createdAt", label: "Joined", render: (r) => fmtDate(r.createdAt) },
];

export default function AdminUsers() {
  const { data, error, loading } = useApi("/admin/users");
  if (loading && !data) return <Skeleton className="h-24 w-full" />;
  if (error) return <p role="alert" className="text-danger">{error}</p>;
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted">Roles are changed with the make-admin command, not on this screen.</p>
      <DataTable columns={columns} rows={data.items} />
    </div>
  );
}