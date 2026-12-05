import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Breadcrumbs from "../components/ui/Breadcrumbs";

export default function HowItWorks() {
  const { t } = useTranslation();
  const steps = t("how.steps", { returnObjects: true });
  const limits = t("how.limits", { returnObjects: true });

  return (
    <div className="max-w-3xl space-y-8">
      <Breadcrumbs items={[{ label: t("nav.home"), to: "/" }, { label: t("how.title") }]} />
      <header className="space-y-2">
        <h1 className="text-3xl font-bold">{t("how.title")}</h1>
        <p className="text-muted">{t("how.intro")}</p>
      </header>

      <ol className="space-y-3">
        {steps.map((s, i) => (
          <li key={s.title} className="card flex gap-4">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary font-bold text-surface">
              {i + 1}
            </span>
            <div>
              <h2 className="text-lg font-bold">{s.title}</h2>
              <p className="text-muted">{s.text}</p>
            </div>
          </li>
        ))}
      </ol>

      <section className="card space-y-2 border-warning/50 bg-warning/10">
        <h2 className="text-lg font-bold">{t("how.limitsTitle")}</h2>
        <ul className="list-disc space-y-1 pl-5">
          {limits.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </section>

      <Link to="/start" className="btn btn-cta">{t("how.cta")}</Link>
    </div>
  );
}