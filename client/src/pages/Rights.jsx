import { useTranslation } from "react-i18next";
import Accordion from "../components/ui/Accordion";
import Breadcrumbs from "../components/ui/Breadcrumbs";
import Quiz from "../components/Quiz";
import { RIGHTS_REVIEWED } from "../config/app";

export default function Rights() {
  const { t } = useTranslation();
  const rights = t("rights.items", { returnObjects: true });

  const items = rights.map((r) => ({
    id: r.id,
    title: r.title,
    meta: `${t("rightsPage.reviewed")}: ${RIGHTS_REVIEWED}`,
    children: (
      <>
        <p>{r.text}</p>
        <p className="mt-2 text-sm text-muted">{r.example}</p>
      </>
    ),
  }));

  return (
    <div className="max-w-3xl space-y-8">
      <Breadcrumbs items={[{ label: t("nav.home"), to: "/" }, { label: t("rightsPage.title") }]} />
      <header className="space-y-2">
        <h1 className="text-3xl font-bold">{t("rightsPage.title")}</h1>
        <p className="text-muted">{t("rightsPage.intro")}</p>
        <p className="text-sm text-muted">{t("rightsPage.note")}</p>
      </header>

      <Accordion items={items} />

      <section className="space-y-3">
        <h2 className="text-2xl font-bold">{t("rightsPage.quizTitle")}</h2>
        <Quiz />
      </section>
    </div>
  );
}