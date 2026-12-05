import { useState } from "react";
import { useTranslation } from "react-i18next";
import { DISPUTE_KEYS } from "../../config/wizard";

export default function StepIssue({ value, onSelect, onNext }) {
  const { t } = useTranslation();
  const [error, setError] = useState("");

  function next() {
    if (!value) {
      setError(t("wz.errType"));
      return;
    }
    onNext();
  }

  return (
    <div className="space-y-4">
      <fieldset className="space-y-3">
        <legend className="sr-only">{t("wizard.fields.disputeType")}</legend>
        {DISPUTE_KEYS.map((key) => {
          const selected = value === key;
          return (
            <label
              key={key}
              className={`flex min-h-[56px] cursor-pointer items-center gap-3 rounded-card border px-4 py-3 ${
                selected ? "border-primary bg-primary/10" : "border-line bg-surface"
              }`}
            >
              <input
                type="radio"
                name="disputeType"
                value={key}
                checked={selected}
                onChange={() => {
                  onSelect(key);
                  setError("");
                }}
                className="h-5 w-5 accent-[var(--primary)]"
              />
              <span className="font-semibold">{t(`wizard.disputeTypes.${key}`)}</span>
            </label>
          );
        })}
      </fieldset>

      {error && (
        <p role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      )}

      <button type="button" className="btn btn-primary w-full sm:w-auto" onClick={next}>
        {t("wizard.fields.next")}
      </button>
    </div>
  );
}