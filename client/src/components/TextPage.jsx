import { useTranslation } from "react-i18next";
import Breadcrumbs from "./ui/Breadcrumbs";

// ns = "about" | "contact" | "privacy" | "terms"  (a key in the language files)
export default function TextPage({ ns }) {
  const { t } = useTranslation();
  const page = t(ns, { returnObjects: true });

  return (
    <div className="max-w-3xl space-y-6">
      <Breadcrumbs items={[{ label: t("nav.home"), to: "/" }, { label: page.title }]} />
      <h1 className="text-3xl font-bold">{page.title}</h1>
      <p className="text-lg text-muted">{page.intro}</p>
      {page.sections.map((s) => (
        <section key={s.h} className="space-y-1">
          <h2 className="text-xl font-bold">{s.h}</h2>
          <p>{s.p}</p>
        </section>
      ))}
    </div>
  );
}