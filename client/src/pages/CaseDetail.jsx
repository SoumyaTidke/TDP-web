import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Breadcrumbs from "../components/ui/Breadcrumbs";
import CopyField from "../components/ui/CopyField";
import FormField from "../components/ui/FormField";
import Modal from "../components/ui/Modal";
import Skeleton from "../components/ui/Skeleton";
import StatusChip from "../components/ui/StatusChip";
import { useToast } from "../components/ui/toastContext";
import DeadlineBadge from "../components/DeadlineBadge";
import { useCases } from "../context/casesContext";
import { api } from "../lib/api";
import { addDays, deadlineInfo, fmtDate } from "../lib/caseUtils";

const STATUSES = ["Draft", "Sent", "Escalated", "Resolved"];

export default function CaseDetail() {
  const { t } = useTranslation();
  const toast = useToast();
  const navigate = useNavigate();
  const { id } = useParams();
  const { cases, loading, setStatus, removeCase } = useCases();
  const c = cases.find((x) => x.id === id);
  const dbId = c ? c.dbId : null;

  const [draft, setDraft] = useState(undefined); // undefined = loading, null = none saved
  const [days, setDays] = useState("2");
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    if (!dbId) return;
    let live = true;
    api
      .get(`/cases/${dbId}/draft`)
      .then((r) => live && setDraft(r.draft))
      .catch(() => live && setDraft(null));
    return () => {
      live = false;
    };
  }, [dbId]);

  if (!c) {
    if (loading) return <Skeleton className="h-40 w-full" />;
    return (
      <div className="space-y-4">
        <p className="text-lg">{t("cases.notFound")}</p>
        <Link to="/cases" className="btn btn-primary">
          {t("cases.back")}
        </Link>
      </div>
    );
  }

  async function changeStatus(e) {
    try {
      await setStatus(c.id, e.target.value);
    } catch (err) {
      toast(err.message, "error");
    }
  }

  async function setReminder() {
    try {
      await api.post("/reminders", { caseId: c.dbId, days: Number(days) });
      toast(t("s8.reminderSet"), "success");
    } catch (err) {
      toast(Object.values(err.fields || {})[0] || err.message, "error");
    }
  }

  async function deleteCase() {
    try {
      await removeCase(c.id);
      setConfirmOpen(false);
      toast(t("s8.caseDeleted"), "success");
      navigate("/cases");
    } catch (err) {
      setConfirmOpen(false);
      toast(err.message, "error");
    }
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
          <FormField as="select" label={t("cases.status")} value={c.status} onChange={changeStatus}>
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

      <section className="space-y-3">
        <h2 className="text-xl font-bold">{t("s8.savedDraft")}</h2>
        {draft === undefined ? (
          <Skeleton className="h-24 w-full" />
        ) : draft ? (
          <CopyField label={t("s8.savedDraft")} text={draft.draftText} />
        ) : (
          <p className="text-muted">{t("s8.noDraft")}</p>
        )}
      </section>

      <section className="card space-y-3">
        <h2 className="text-xl font-bold">{t("s8.remindTitle")}</h2>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="sm:w-48">
            <FormField
              label={t("s8.remindIn")}
              type="number"
              min="1"
              max="60"
              value={days}
              onChange={(e) => setDays(e.target.value)}
            />
          </div>
          <button type="button" className="btn btn-primary" onClick={setReminder}>
            {t("s8.remindBtn")}
          </button>
        </div>
        <p className="text-sm text-muted">{t("s8.reminderNote")}</p>
      </section>

      <button type="button" className="btn btn-outline !text-danger" onClick={() => setConfirmOpen(true)}>
        {t("s8.deleteCase")}
      </button>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title={t("s8.deleteCaseTitle")}
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => setConfirmOpen(false)}>
              {t("s8.cancel")}
            </button>
            <button type="button" className="btn btn-cta" onClick={deleteCase}>
              {t("s8.deleteConfirm")}
            </button>
          </>
        }
      >
        <p className="text-muted">{t("s8.deleteCaseText")}</p>
      </Modal>
    </div>
  );
}