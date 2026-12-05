import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { APP_NAME } from "../config/app";

export default function Home() {
  const { t } = useTranslation();
  const problems = Object.values(t("wizard.disputeTypes", { returnObjects: true }));
  const steps = t("home.steps", { returnObjects: true });

  return (
    <div className="space-y-12">
      <section className="py-6">
        <h1 className="mb-3 text-4xl font-extrabold text-primary">{APP_NAME}</h1>
        <p className="mb-6 max-w-xl text-lg text-muted">{t("home.tagline")}</p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link to="/start" className="btn btn-cta">{t("home.ctaStart")}</Link>
          <Link to="/rights" className="btn btn-outline">{t("home.ctaRights")}</Link>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl font-bold">{t("home.problemsTitle")}</h2>
        <p className="text-muted">{t("home.problemsIntro")}</p>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {problems.map((p) => (
            <li key={p} className="card font-semibold">{p}</li>
          ))}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl font-bold">{t("home.stepsTitle")}</h2>
        <ol className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title} className="card shadow-s2">
              <span className="mb-2 flex h-8 w-8 items-center justify-center rounded-full bg-primary font-bold text-surface">
                {i + 1}
              </span>
              <h3 className="mb-1 text-lg font-bold">{s.title}</h3>
              <p className="text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}