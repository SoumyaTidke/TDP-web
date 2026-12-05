import { useState } from "react";
import { useTranslation } from "react-i18next";
import Breadcrumbs from "../components/ui/Breadcrumbs";
import CaseTable from "../components/CaseTable";
import { useCases } from "../context/casesContext";

const FILTERS = ["All", "Draft", "Sent", "Escalated", "Resolved"];

export default function Cases() {
  const { t } = useTranslation();
  const { cases } = useCases();
  const [filter, setFilter] = useState("All");

  const shown = filter === "All" ? cases : cases.filter((c) => c.status === filter);

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: t("nav.home"), to: "/" }, { label: t("cases.title") }]} />
      <h1 className="text-3xl font-bold">{t("cases.title")}</h1>

      <div role="group" aria-label={t("cases.filterLabel")} className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
            className={`btn !min-h-[40px] ${filter === f ? "btn-primary" : "btn-outline"}`}
          >
            {f === "All" ? t("cases.all") : f}
          </button>
        ))}
      </div>

      <CaseTable cases={shown} emptyText={t("cases.emptyFilter")} />
    </div>
  );
}