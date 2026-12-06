import { useMemo, useState } from "react";
import { Copy, ExternalLink } from "lucide-react";
import { useTranslation } from "react-i18next";
import CopyField from "../ui/CopyField";
import { useToast } from "../ui/toastContext";
import { buildDraft } from "../../lib/draftBuilder";
import { PORTALS } from "../../config/portals";

export default function FilePack({ data, draftText }) {
  const { t } = useTranslation();
  const toast = useToast();
  const [id, setId] = useState(PORTALS[0].id);

  const portal = PORTALS.find((p) => p.id === id);
  const draft = useMemo(() => buildDraft(data), [data]);
  const ctx = { data, draft, draftText };

  const values = portal.fields.map((f) => ({ ...f, text: f.get(ctx) }));
  const overCount = values.filter((v) => v.text.length > v.limit).length;
  const guide = t(`pack.guide.${id}`, { returnObjects: true });

  async function copyAll() {
    const all = values.map((v) => `${v.label}:\n${v.text}`).join("\n\n");
    try {
      await navigator.clipboard.writeText(all);
      toast(t("pack.copiedAll"), "success");
    } catch (e) {
      toast("Copy failed. Copy each box by hand.", "error");
    }
  }

  return (
    <section className="space-y-5" aria-label={t("pack.title")}>
      <div className="space-y-1">
        <h3 className="text-xl font-bold">{t("pack.title")}</h3>
        <p className="text-sm text-muted">{t("pack.intro")}</p>
      </div>

      {/* Channel selector */}
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">{t("pack.channelLabel")}</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {PORTALS.map((p) => (
            <label
              key={p.id}
              className={`flex min-h-[48px] cursor-pointer items-center gap-2 rounded-input border px-3 py-2 ${
                id === p.id ? "border-primary bg-primary/10" : "border-line bg-surface"
              }`}
            >
              <input
                type="radio"
                name="channel"
                checked={id === p.id}
                onChange={() => setId(p.id)}
                className="h-5 w-5 accent-[var(--primary)]"
              />
              <span className="font-semibold">{t(`pack.${p.id}`)}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {!portal.verified && (
        <p role="note" className="rounded-input border border-warning/60 bg-warning/15 p-3 text-sm font-medium">
          {t("pack.unverified")}
        </p>
      )}

      {overCount > 0 && (
        <p role="alert" className="rounded-input border border-danger/50 bg-danger/10 p-3 text-sm font-medium text-danger">
          {t("pack.overLimit", { n: overCount })}
        </p>
      )}

      {/* One box per field */}
      <div className="space-y-3">
        {values.map((v) => (
          <CopyField key={`${id}-${v.key}`} label={v.label} text={v.text} limit={v.limit} />
        ))}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <button type="button" className="btn btn-primary" onClick={copyAll}>
          <Copy size={18} aria-hidden="true" />
          {t("pack.copyAll")}
        </button>
        {portal.url && (
          <a href={portal.url} target="_blank" rel="noopener noreferrer" className="btn btn-cta">
            {t("pack.openPortal")}
            <ExternalLink size={16} aria-hidden="true" />
          </a>
        )}
      </div>
      {!portal.url && <p className="text-sm text-muted">{t("pack.noPortal")}</p>}

      {/* Filing guide */}
      <div className="card space-y-3">
        <h4 className="font-heading text-lg font-bold">{t("pack.guideTitle")}</h4>
        <ol className="list-decimal space-y-1 pl-5">
          {Array.isArray(guide) && guide.map((s) => <li key={s}>{s}</li>)}
        </ol>
        <p className="text-sm text-muted">
          {t("pack.lastVerified")}: {portal.lastVerified || t("pack.notVerified")}
        </p>
      </div>
    </section>
  );
}