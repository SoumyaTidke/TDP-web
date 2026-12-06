import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import Accordion from "../components/ui/Accordion";
import Breadcrumbs from "../components/ui/Breadcrumbs";
import Quiz from "../components/Quiz";
import { RIGHTS_REVIEWED } from "../config/app";
import { api } from "../lib/api";
import { fmtDate } from "../lib/caseUtils";

export default function Rights() {
  const { t, i18n } = useTranslation();
  const [remote, setRemote] = useState(null);

  useEffect(() => {
    let live = true;
    api
      .get("/rights")
      .then((r) => live && setRemote(r.items))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  // English comes from the database (editable in the admin panel).
  // Hindi, or English if the server is unreachable, comes from the language file.
  const fromServer = i18n.language === "en" && remote !== null;
  const rights = fromServer ? remote : t("rights.items", { returnObjects: true });

  const items = rights.map((r) => ({
    id: r.id,
    title: r.title,
    meta: `${t("rightsPage.reviewed")}: ${
      fromServer ? (r.reviewed ? fmtDate(r.reviewed) : "-") : RIGHTS_REVIEWED
    }`,
    children: (
      <>
        <p>{r.text}</p>
        {r.example && <p className="mt-2 text-sm text-muted">{r.example}</p>}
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