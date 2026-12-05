import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import CaseTable from "../components/CaseTable";
import DeadlineBadge from "../components/DeadlineBadge";
import { useAuth } from "../context/authContext";
import { useCases } from "../context/casesContext";
import { deadlineInfo, fmtDate } from "../lib/caseUtils";

const STATUSES = ["Draft", "Sent", "Escalated", "Resolved"];

export default function Dashboard() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { cases } = useCases();

  const cards = [
    { label: t("dash.total"), value: cases.length },
    ...STATUSES.map((s) => ({ label: s, value: cases.filter((c) => c.status === s).length })),
  ];

  const upcoming = cases
    .map((c) => ({ c, d: deadlineInfo(c) }))
    .filter((x) => x.d)
    .sort((a, b) => a.d.days - b.d.days);

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold">{t("dash.title")}</h1>
          <p className="text-muted">{t("dash.welcome", { name: user.name })}</p>
        </div>
        <Link to="/start" className="btn btn-cta">
          {t("dash.new")}
        </Link>
      </header>

      <p className="text-sm text-muted">{t("dash.sample")}</p>

      <section aria-label={t("dash.title")} className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
        {cards.map((c) => (
          <div key={c.label} className="card">
            <p className="text-3xl font-extrabold text-primary">{c.value}</p>
            <p className="text-sm text-muted">{c.label}</p>
          </div>
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl font-bold">{t("dash.upcoming")}</h2>
        {upcoming.length === 0 ? (
          <p className="text-muted">{t("dash.noUpcoming")}</p>
        ) : (
          <ul className="space-y-2">
            {upcoming.map(({ c, d }) => (
              <li key={c.id} className="card flex flex-wrap items-center justify-between gap-2 !py-3">
                <span>
                  <Link to={`/cases/${c.id}`} className="font-semibold text-primary underline">
                    {c.id}
                  </Link>{" "}
                  · {c.platform} · {fmtDate(d.due)}
                </span>
                <DeadlineBadge info={d} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-2xl font-bold">{t("dash.recent")}</h2>
          {cases.length > 0 && (
            <Link to="/cases" className="text-sm font-semibold text-primary underline">
              {t("dash.viewAll")}
            </Link>
          )}
        </div>
        {cases.length === 0 ? (
          <div className="card space-y-3 text-center">
            <h3 className="text-xl font-bold">{t("dash.emptyTitle")}</h3>
            <p className="text-muted">{t("dash.emptyText")}</p>
            <Link to="/start" className="btn btn-cta mx-auto">
              {t("dash.new")}
            </Link>
          </div>
        ) : (
          <CaseTable cases={cases.slice(0, 5)} />
        )}
      </section>
    </div>
  );
}