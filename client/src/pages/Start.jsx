import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import Breadcrumbs from "../components/ui/Breadcrumbs";
import Stepper from "../components/ui/Stepper";
import StepIssue from "../components/wizard/StepIssue";
import StepDetails from "../components/wizard/StepDetails";
import StepReview from "../components/wizard/StepReview";
import StepDraft from "../components/wizard/StepDraft";
import StepChecklist from "../components/wizard/StepChecklist";
import StepFile from "../components/wizard/StepFile";
import { buildDraft } from "../lib/draftBuilder";

const KEY = "cj-wizard"; // sessionStorage: cleared when the tab closes
const emptyData = {
  disputeType: "",
  platform: "",
  orderId: "",
  amount: "",
  purchaseDate: "",
  name: "",
  description: "",
};
const empty = { step: 0, data: emptyData, draftText: "", ticked: [], signedIn: false };

function load() {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      return { ...empty, ...saved, data: { ...emptyData, ...saved.data } };
    }
  } catch (e) {
    /* ignore */
  }
  return empty;
}

const TITLE_KEYS = ["issueTitle", "detailsTitle", "reviewTitle", "draftTitle", "checklistTitle", "fileTitle"];

export default function Start() {
  const { t } = useTranslation();
  const [state, setState] = useState(load);
  const headingRef = useRef(null);

  // Typed data is saved in the browser, so a refresh or a failure does not lose it
  useEffect(() => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      /* ignore */
    }
  }, [state]);

  // Move keyboard focus to the step heading when the step changes
  useEffect(() => {
    headingRef.current?.focus();
  }, [state.step]);

  const update = (patch) => setState((s) => ({ ...s, ...patch }));
  const go = (step) => {
    update({ step });
    window.scrollTo({ top: 0 });
  };
  const setData = (patch) => setState((s) => ({ ...s, data: { ...s.data, ...patch } }));
  const toggleTick = (id) =>
    setState((s) => ({
      ...s,
      ticked: s.ticked.includes(id) ? s.ticked.filter((x) => x !== id) : [...s.ticked, id],
    }));

  const { step, data, signedIn } = state;
  const stepNames = t("wizard.steps", { returnObjects: true });

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: t("nav.home"), to: "/" }, { label: t("wz.title") }]} />
      <header className="space-y-1">
        <h1 className="text-3xl font-bold">{t("wz.title")}</h1>
        <p className="text-muted">{t("wz.intro")}</p>
      </header>

      {/* TEMPORARY: removed in Stage 5 when real login exists */}
      <label className="flex w-fit items-center gap-2 rounded-input border border-dashed border-line px-3 py-2 text-sm text-muted">
        <input
          type="checkbox"
          checked={signedIn}
          onChange={(e) => update({ signedIn: e.target.checked })}
          className="h-4 w-4 accent-[var(--primary)]"
        />
        Test mode (removed later): pretend I am signed in
      </label>

      <Stepper steps={stepNames} current={step} />

      <div className="grid gap-6 md:grid-cols-[1fr_260px]">
        <section aria-labelledby="step-heading" className="min-w-0 space-y-4">
          <h2
            id="step-heading"
            ref={headingRef}
            tabIndex={-1}
            className="text-2xl font-bold outline-none"
          >
            {t(`wz.${TITLE_KEYS[step]}`)}
          </h2>

          {step === 0 && (
            <StepIssue
              value={data.disputeType}
              onSelect={(v) => setData({ disputeType: v })}
              onNext={() => go(1)}
            />
          )}
          {step === 1 && (
            <StepDetails
              data={data}
              onBack={() => go(0)}
              onSave={(values) => {
                setData(values);
                go(2);
              }}
            />
          )}
          {step === 2 && (
            <StepReview
              data={data}
              onEdit={go}
              onBack={() => go(1)}
              onCreate={() => {
                update({ draftText: buildDraft(data).text, step: 3 });
                window.scrollTo({ top: 0 });
              }}
            />
          )}
          {step === 3 && (
            <StepDraft
              data={data}
              draftText={state.draftText}
              onChange={(v) => update({ draftText: v })}
              signedIn={signedIn}
              onBack={() => go(2)}
              onNext={() => go(4)}
            />
          )}
          {step === 4 && (
            <StepChecklist
              type={data.disputeType}
              ticked={state.ticked}
              onToggle={toggleTick}
              signedIn={signedIn}
              onBack={() => go(3)}
              onNext={() => go(5)}
            />
          )}
          {step === 5 && (
            <StepFile
              signedIn={signedIn}
              onBack={() => go(4)}
              onRestart={() => {
                setState({ ...empty, signedIn });
                window.scrollTo({ top: 0 });
              }}
            />
          )}
        </section>

        {/* Side summary: shown from 768px up */}
        <aside className="hidden md:block" aria-label={t("wz.summary")}>
          <div className="card sticky top-24 space-y-2 text-sm">
            <h2 className="font-heading font-bold">{t("wz.summary")}</h2>
            <p className="text-muted">
              {data.disputeType ? t(`wizard.disputeTypes.${data.disputeType}`) : t("wz.notProvided")}
            </p>
            {data.platform && <p>{data.platform}</p>}
            {data.orderId && <p className="text-muted">#{data.orderId}</p>}
            {data.amount && <p className="text-muted">₹{data.amount}</p>}
          </div>
        </aside>
      </div>
    </div>
  );
}