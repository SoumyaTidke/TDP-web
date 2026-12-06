import { useEffect, useState } from "react";
import FormField from "../../components/ui/FormField";
import Modal from "../../components/ui/Modal";
import DataTable from "../../components/ui/DataTable";
import Skeleton from "../../components/ui/Skeleton";
import { useToast } from "../../components/ui/toastContext";
import { api } from "../../lib/api";
import { fmtDate } from "../../lib/caseUtils";
import { useApi } from "../../lib/useApi";

function Editor({ card, onClose, onSaved }) {
  const toast = useToast();
  const [title, setTitle] = useState(card.title);
  const [body, setBody] = useState(card.body);
  const [status, setStatus] = useState(card.status);
  const [reviewed, setReviewed] = useState(false);
  const [errors, setErrors] = useState({});
  const [versions, setVersions] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get(`/admin/content/${card.id}/versions`)
      .then((r) => setVersions(r.items))
      .catch(() => setVersions([]));
  }, [card.id]);

  async function save() {
    setSaving(true);
    setErrors({});
    try {
      const payload = { title, body, status };
      if (reviewed) payload.reviewedOn = new Date().toISOString().slice(0, 10);
      await api.put(`/admin/content/${card.id}`, payload);
      toast("Card saved", "success");
      onSaved();
    } catch (e) {
      setErrors(e.fields || {});
      toast(e.message, "error");
    } finally {
      setSaving(false);
    }
  }

  async function restore(version) {
    try {
      await api.post(`/admin/content/${card.id}/restore`, { version });
      toast(`Version ${version} restored as a new version`, "success");
      onSaved();
    } catch (e) {
      toast(e.message, "error");
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={`Edit: ${card.title}`}
      footer={
        <>
          <button type="button" className="btn btn-outline" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn btn-primary" onClick={save} disabled={saving}>
            Save
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <FormField label="Title" value={title} onChange={(e) => setTitle(e.target.value)} error={errors.title} />
        <FormField
          as="textarea"
          label="Text"
          hint="First paragraph is the right. After a blank line, write the example."
          value={body}
          onChange={(e) => setBody(e.target.value)}
          error={errors.body}
        />
        <FormField as="select" label="Status" value={status} onChange={(e) => setStatus(e.target.value)} error={errors.status}>
          <option value="published">Published (visible on the site)</option>
          <option value="draft">Draft (hidden)</option>
        </FormField>
        <label className="flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            checked={reviewed}
            onChange={(e) => setReviewed(e.target.checked)}
            className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--primary)]"
          />
          <span>I checked this against the official sources. Mark it as reviewed today.</span>
        </label>

        <div>
          <h3 className="mb-2 font-heading font-bold">Version history</h3>
          {versions === null ? (
            <Skeleton className="h-12 w-full" />
          ) : (
            <ul className="space-y-2">
              {versions.map((v) => (
                <li key={v.version} className="flex items-center justify-between gap-3 rounded-input border border-line p-2 text-sm">
                  <span>
                    <strong>v{v.version}</strong> · {new Date(v.createdAt).toLocaleString("en-IN")}
                    {v.createdBy ? ` · user #${v.createdBy}` : " · system"}
                    {v.version === card.version && " · current"}
                  </span>
                  {v.version !== card.version && (
                    <button type="button" className="font-semibold text-primary underline" onClick={() => restore(v.version)}>
                      Restore
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Modal>
  );
}

export default function AdminContent() {
  const { data, error, loading, reload } = useApi("/admin/content");
  const [editing, setEditing] = useState(null);

  if (loading && !data) return <Skeleton className="h-40 w-full" />;
  if (error) return <p role="alert" className="text-danger">{error}</p>;

  const columns = [
    { key: "title", label: "Card" },
    {
      key: "status",
      label: "Status",
      render: (r) => (
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            r.status === "published" ? "bg-success/15 text-success" : "bg-muted/15 text-muted"
          }`}
        >
          {r.status === "published" ? "Published" : "Draft"}
        </span>
      ),
    },
    { key: "version", label: "Version", render: (r) => `v${r.version}` },
    {
      key: "reviewed",
      label: "Last reviewed",
      render: (r) => (
        <span>
          {r.reviewedOn ? fmtDate(r.reviewedOn) : "Never"}
          {r.stale && (
            <span className="ml-2 rounded-full bg-warning/25 px-2 py-0.5 text-xs font-semibold text-ink">Review due</span>
          )}
        </span>
      ),
    },
    {
      key: "edit",
      label: "",
      render: (r) => (
        <button type="button" className="font-semibold text-primary underline" onClick={() => setEditing(r)}>
          Edit<span className="sr-only"> {r.title}</span>
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">
        These are the six rights cards. Edits change the English text. Hindi text is in the language file.
      </p>
      <DataTable columns={columns} rows={data.items} />
      {editing && (
        <Editor
          key={editing.id}
          card={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            reload();
          }}
        />
      )}
    </div>
  );
}