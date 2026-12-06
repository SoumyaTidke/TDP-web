
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import Breadcrumbs from "../components/ui/Breadcrumbs";
import Stepper from "../components/ui/Stepper";
import { useToast } from "../components/ui/toastContext";
import StepIssue from "../components/wizard/StepIssue";
import StepDetails from "../components/wizard/StepDetails";
import StepReview from "../components/wizard/StepReview";
import StepDraft from "../components/wizard/StepDraft";
import StepChecklist from "../components/wizard/StepChecklist";
import StepFile from "../components/wizard/StepFile";
import { useAuth } from "../context/authContext";
import { useCases } from "../context/casesContext";
import { api } from "../lib/api";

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
const empty = {
  step: 0,
  data: emptyData,
  subject: "",
  preview: "",
  draftText: "",
  problem: "",
  relief: "",
  ticked: [],
  caseDbId: null,
};

function load() {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      return { ...empty, ...saved, data: { ...emptyData, ...saved.data } };
    }
  } catch {
    /* ignore */
  }
  return empty;
}

const TITLE_KEYS = [
  "issueTitle",
  "detailsTitle",
  "reviewTitle",
  "draftTitle",
  "checklistTitle",
  "fileTitle",
];

export default function Start() {
  const { t } = useTranslation();
  const toast = useToast();
  const { user, loading: authLoading } = useAuth();
  const { addCase } = useCases();
  const [state, setState] = useState(load);
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const headingRef = useRef(null);

  const signedIn = !!user;
  const { step, data } = state;
  const stepNames = t("wizard.steps", { returnObjects: true });

  // Typed data is saved in the browser, so a refresh does not lose it
  useEffect(() => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* ignore */
    }
  }, [state]);

  // Count one anonymous "wizard started" per browser tab session
  useEffect(() => {
    try {
      if (sessionStorage.getItem("cj-tracked-start")) return;
      sessionStorage.setItem("cj-tracked-start", "1");
    } catch {
      return;
    }
    api.post("/events", { name: "wizard_started" }).catch(() => {});
  }, []);

  // Move keyboard focus to the step heading when the step changes
  useEffect(() => {
    headingRef.current?.focus();
  }, [step]);

  const update = (patch) => setState((s) => ({ ...s, ...patch }));

  const go = (n) => {
    update({ step: n });
    window.scrollTo({ top: 0 });
  };

  const setData = (patch) =>
    setState((s) => ({ ...s, data: { ...s.data, ...patch } }));

  // Ask the SERVER for the draft. A guest gets a preview, a signed-in user gets the full text.
  async function createDraft() {
    setBusy(true);
    try {
      const r = await api.post("/drafts", data);
      update({
        step: 3,
        subject: r.subject || "",
        preview: r.preview || "",
        draftText: r.text || "",
        problem: r.problem || "",
        relief: r.relief || "",
      });
      window.scrollTo({ top: 0 });
    } catch (e) {
      toast(Object.values(e.fields || {})[0] || e.message, "error");
      update({ step: 2 }); // typed data is kept
    } finally {
      setBusy(false);
    }
  }

  // After a refresh, or after signing in, fetch whatever the draft step is missing
  const needsDraft = step >= 3 && (signedIn ? !state.draftText : !state.preview);

  useEffect(() => {
    if (!needsDraft || authLoading) return;

    let live = true;

    Promise.resolve().then(() => {
      if (live) createDraft();
    });

    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [needsDraft, authLoading]);

  function toggleTick(id) {
    const next = state.ticked.includes(id)
      ? state.ticked.filter((x) => x !== id)
      : [...state.ticked, id];

    update({ ticked: next });

    if (state.caseDbId) {
      api
        .put(`/cases/${state.caseDbId}/evidence`, { ticked: next })
        .catch((e) => toast(e.message, "error"));
    }
  }

  async function saveCase() {
    setSaving(true);
    try {
      let dbId = state.caseDbId;

      if (!dbId) {
        const c = await addCase(data);
        dbId = c.dbId;
        update({ caseDbId: dbId });
      }

      if (user.consent) {
        await api.put(`/cases/${dbId}/draft`, {
          data,
          draftText: state.draftText,
        });
      }

      if (state.ticked.length > 0) {
        await api.put(`/cases/${dbId}/evidence`, {
          ticked: state.ticked,
        });
      }

      toast(
        user.consent ? t("s8.caseSaved") : t("s8.caseSavedNoDraft"),
        "success"
      );
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[
          { label: t("nav.home"), to: "/" },
          { label: t("wz.title") },
        ]}
      />

      <header className="space-y-1">
        <h1 className="text-3xl font-bold">{t("wz.title")}</h1>
        <p className="text-muted">{t("wz.intro")}</p>
      </header>

      <Stepper steps={stepNames} current={step} />

      <div className="grid gap-6 md:grid-cols-[1fr_260px]">
        <section
          aria-labelledby="step-heading"
          className="min-w-0 space-y-4"
        >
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
              busy={busy}
              onEdit={go}
              onBack={() => go(1)}
              onCreate={createDraft}
            />
          )}

          {step === 3 &&
            (busy ? (
              <p role="status" className="text-muted">
                {t("s8.creating")}
              </p>
            ) : (
              <StepDraft
                draftText={state.draftText}
                preview={state.preview}
                onChange={(v) => update({ draftText: v })}
                signedIn={signedIn}
                consent={!!user?.consent}
                caseDbId={state.caseDbId}
                saving={saving}
                onSave={saveCase}
                onBack={() => go(2)}
                onNext={() => go(4)}
              />
            ))}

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
              data={data}
              draft={{
                subject: state.subject,
                problem: state.problem,
                relief: state.relief,
                text: state.draftText,
              }}
              draftText={state.draftText}
              onBack={() => go(4)}
              onRestart={() => {
                setState(empty);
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
              {data.disputeType
                ? t(`wizard.disputeTypes.${data.disputeType}`)
                : t("wz.notProvided")}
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
