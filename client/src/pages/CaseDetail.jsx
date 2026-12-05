import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Breadcrumbs from "../components/ui/Breadcrumbs";
import FormField from "../components/ui/FormField";
import StatusChip from "../components/ui/StatusChip";
import DeadlineBadge from "../components/DeadlineBadge";
import { useCases } from "../context/casesContext";
import { addDays, deadlineInfo, fmtDate } from "../lib/caseUtils";

const STATUSES = ["Draft", "Sent", "Escalated", "Resolved"];

export default function CaseDetail() {
  const { t } = useTranslation();
  const { id } = useParams();
  const { cases, setStatus } = useCases();
  const c = cases.find((x) => x.id === id);

  if (!c) {
    return (
      <div className="space-y-4">
        <p className="text-lg">{t("cases.notFound")}</p>
        <Link to="/cases" className="btn btn-primary">
          {t("cases.back")}
        </Link>
      </div>
    );
  }

  const rows = [
    [t("cases.colIssue"), t(`wizard.disputeTypes.${c.disputeType}`)],
    [t("cases.colPlatform"), c.platform],
    [t("cases.order"), c.orderId || "-"],
    [t("cases.amount"), c.amount ? `₹${c.amount}` : "-"],
    [t("cases.created"), fmtDate(c.createdAt)],
    [t("cases.sent"), fmtDate(c.sentAt)],
  ];

  const timeline = c.sentAt
    ? [
        { when: fmtDate(c.sentAt), text: t("cases.tlSent") },
        { when: fmtDate(addDays(c.sentAt, 2)), text: t("cases.tlAck") },
        { when: fmtDate(addDays(c.sentAt, 30)), text: t("cases.tlResolve") },
        { when: "", text: t("cases.tlNext") },
      ]
    : [];

  return (
    <div className="max-w-3xl space-y-6">
      <Breadcrumbs
        items={[
          { label: t("nav.home"), to: "/" },
          { label: t("cases.title"), to: "/cases" },
          { label: c.id },
        ]}
      />

      <header className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-bold">{c.id}</h1>
        <StatusChip status={c.status} />
        <DeadlineBadge info={deadlineInfo(c)} />
      </header>

      <section className="card space-y-4">
        <h2 className="text-xl font-bold">{t("cases.info")}</h2>
        <dl className="grid gap-3 sm:grid-cols-2">
          {rows.map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm font-semibold text-muted">{label}</dt>
              <dd className="break-words">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="max-w-xs">
          <FormField
            as="select"
            label={t("cases.status")}
            value={c.status}
            onChange={(e) => setStatus(c.id, e.target.value)}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </FormField>
        </div>
      </section>

      <section className="card space-y-3">
        <h2 className="text-xl font-bold">{t("cases.timeline")}</h2>
        {timeline.length === 0 ? (
          <p className="text-muted">{t("cases.tlDraft")}</p>
        ) : (
          <ol className="space-y-3 border-l-2 border-line pl-4">
            {timeline.map((item) => (
              <li key={item.text}>
                {item.when && <p className="text-sm font-semibold text-primary">{item.when}</p>}
                <p>{item.text}</p>
              </li>
            ))}
          </ol>
        )}
        <p className="text-sm text-muted">{t("cases.tlNote")}</p>
        <Link to="/where-to-complain" className="btn btn-outline">
          {t("cases.where")}
        </Link>
      </section>
    </div>
  );
}