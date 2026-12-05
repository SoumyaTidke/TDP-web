import { ExternalLink } from "lucide-react";
import { useTranslation } from "react-i18next";
import Breadcrumbs from "../components/ui/Breadcrumbs";
import { CHANNEL_LINKS } from "../config/app";

export default function WhereToComplain() {
  const { t } = useTranslation();
  const channels = t("where.channels", { returnObjects: true });

  return (
    <div className="max-w-3xl space-y-8">
      <Breadcrumbs items={[{ label: t("nav.home"), to: "/" }, { label: t("where.title") }]} />
      <header className="space-y-2">
        <h1 className="text-3xl font-bold">{t("where.title")}</h1>
        <p className="text-muted">{t("where.intro")}</p>
      </header>

      <div className="space-y-4">
        {channels.map((c, i) => (
          <article key={c.name} className="card space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-cta">{c.tag}</p>
            <h2 className="text-xl font-bold">{c.name}</h2>
            <p>{c.text}</p>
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
    </div>
  );
}