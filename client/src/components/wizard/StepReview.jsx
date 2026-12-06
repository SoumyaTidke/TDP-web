import { useTranslation } from "react-i18next";

export default function StepReview({ data, onEdit, onBack, onCreate, busy }) {
  const { t } = useTranslation();
  const canCreate = data.platform.trim() !== "" && data.description.trim() !== "";

  const rows = [
    { label: t("wizard.fields.disputeType"), value: t(`wizard.disputeTypes.${data.disputeType}`), step: 0 },
    { label: t("wizard.fields.platform"), value: data.platform, step: 1 },
    { label: t("wizard.fields.orderId"), value: data.orderId, step: 1 },
    { label: t("wizard.fields.amount"), value: data.amount, step: 1 },
    { label: t("wizard.fields.purchaseDate"), value: data.purchaseDate, step: 1 },
    { label: t("wizard.fields.name"), value: data.name, step: 1 },
    { label: t("wizard.fields.description"), value: data.description, step: 1 },
  ];

  return (
    <div className="space-y-5">
      <dl className="card divide-y divide-line !p-0">
        {rows.map((r) => (
          <div key={r.label} className="flex items-start justify-between gap-4 px-4 py-3">
            <div className="min-w-0">
              <dt className="text-sm font-semibold text-muted">{r.label}</dt>
              <dd className="whitespace-pre-wrap break-words">
                {r.value || <span className="text-muted">{t("wz.notProvided")}</span>}
              </dd>
            </div>
            <button
              type="button"
              onClick={() => onEdit(r.step)}
              className="shrink-0 text-sm font-semibold text-primary underline"
            >
              {t("wz.edit")}
            </button>
          </div>
        ))}
      </dl>

      {!canCreate && <p className="text-sm text-muted">{t("wz.createHint")}</p>}

      <div className="flex flex-col-reverse gap-3 sm:flex-row">
        <button type="button" className="btn btn-outline" onClick={onBack}>
          {t("wizard.fields.back")}
        </button>
        <button type="button" className="btn btn-cta" disabled={!canCreate || busy} onClick={onCreate}>
          {t("wizard.fields.createDraft")}
        </button>
      </div>
    </div>
  );
}