import { useTranslation } from "react-i18next";
import Accordion from "../components/ui/Accordion";
import Breadcrumbs from "../components/ui/Breadcrumbs";

export default function Faq() {
  const { t } = useTranslation();
  const faq = t("faq.items", { returnObjects: true });
  const items = faq.map((f) => ({ id: f.id, title: f.q, children: <p>{f.a}</p> }));

  return (
    <div className="max-w-3xl space-y-6">
      <Breadcrumbs items={[{ label: t("nav.home"), to: "/" }, { label: t("faq.title") }]} />
      <h1 className="text-3xl font-bold">{t("faq.title")}</h1>
      <Accordion items={items} />
    </div>
  );
}