import { ExternalLink } from "lucide-react";
import { useTranslation } from "react-i18next";
import GateBanner from "../ui/GateBanner";
import { CHANNEL_LINKS } from "../../config/app";
import FilePack from "./FilePack";

export default function StepFile({ signedIn, data, draft, draftText, onBack, onRestart }) {
  const { t } = useTranslation();
  const channels = t("where.channels", { returnObjects: true });

  return (
    <div className="space-y-5">
      <p className="rounded-input border border-warning/50 bg-warning/10 p-3 text-sm font-medium">
        {t("wz.fileNote")}
      </p>

      <div className="space-y-4">
        {channels.map((c, i) => (
          <article
            key={c.name}
            className={`card space-y-2 ${i === 0 ? "border-primary" : ""}`}
          >
            {i === 0 && (
              <p className="text-xs font-semibold uppercase tracking-wide text-cta">
                {t("wz.recommended")}
              </p>
            )}
            <h3 className="text-lg font-bold">{c.name}</h3>
            <div className="rounded-input border border-line bg-page p-3 text-sm">
              <p className="mb-1 font-semibold">{t("where.expectLabel")}</p>
              <p className="text-muted">{c.expect}</p>
            </div>
            {CHANNEL_LINKS[i] && (
              <a
                href={CHANNEL_LINKS[i]}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline"
              >
                {t("where.openSite")}
                <ExternalLink size={16} aria-hidden="true" />
              </a>
            )}
          </article>
        ))}
      </div>

      {signedIn ? (
        <FilePack data={data} draft={draft} draftText={draftText} />
      ) : (
        <GateBanner message={t("wz.gateFile")} />
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row">
        <button type="button" className="btn btn-outline" onClick={onBack}>
          {t("wizard.fields.back")}
        </button>
        <button type="button" className="btn btn-outline" onClick={onRestart}>
          {t("wz.startOver")}
        </button>
      </div>
    </div>
  );
}