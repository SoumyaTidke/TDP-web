import { useState } from "react";
import { useTranslation } from "react-i18next";
import { CheckCircle2, XCircle } from "lucide-react";
import { api } from "../lib/api";

export default function Quiz() {
  const { t } = useTranslation();
  const questions = t("quiz.questions", { returnObjects: true });

  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  if (!Array.isArray(questions)) return null;
  const q = questions[index];
  const isLast = index + 1 === questions.length;

  function check() {
    if (selected === null) return;
    setChecked(true);
    if (selected === q.answer) setScore((s) => s + 1);
  }

  function next() {
    if (isLast) {
      setFinished(true);
      api.post("/events", { name: "quiz_finished" }).catch(() => {});
    } else {
      setIndex(index + 1);
      setSelected(null);
      setChecked(false);
    }
  }

  function restart() {
    setIndex(0);
    setSelected(null);
    setChecked(false);
    setScore(0);
    setFinished(false);
  }

  if (finished) {
    return (
      <div className="card space-y-3 text-center">
        <h3 className="text-xl font-bold">{t("rightsPage.score")}</h3>
        <p className="text-3xl font-extrabold text-primary">
          {score} {t("rightsPage.outOf")} {questions.length}
        </p>
        <button type="button" className="btn btn-primary" onClick={restart}>
          {t("rightsPage.restart")}
        </button>
      </div>
    );
  }

  return (
    <div className="card space-y-4">
      <p className="text-sm font-semibold text-muted">
        {t("rightsPage.question")} {index + 1} {t("rightsPage.of")} {questions.length}
      </p>

      <fieldset className="space-y-3">
        <legend className="mb-3 font-heading text-lg font-semibold">{q.q}</legend>
        {q.options.map((opt, i) => {
          let border = "border-line";
          if (checked && i === q.answer) border = "border-success bg-success/10";
          else if (checked && i === selected) border = "border-danger bg-danger/10";
          else if (!checked && i === selected) border = "border-primary bg-primary/10";

          return (
            <label
              key={opt}
              className={`flex min-h-[48px] cursor-pointer items-center gap-3 rounded-input border px-4 py-3 ${border}`}
            >
              <input
                type="radio"
                name={`quiz-${index}`}
                checked={selected === i}
                disabled={checked}
                onChange={() => setSelected(i)}
                className="h-5 w-5 accent-[var(--primary)]"
              />
              <span>{opt}</span>
            </label>
          );
        })}
      </fieldset>

      {checked && (
        <div role="status" className="flex items-start gap-2 rounded-input bg-page p-3 text-sm">
          {selected === q.answer ? (
            <CheckCircle2 size={20} className="shrink-0 text-success" aria-hidden="true" />
          ) : (
            <XCircle size={20} className="shrink-0 text-danger" aria-hidden="true" />
          )}
          <p>
            <strong>{selected === q.answer ? t("rightsPage.correct") : t("rightsPage.wrong")}</strong>{" "}
            {q.explain}
          </p>
        </div>
      )}

      {!checked ? (
        <button type="button" className="btn btn-primary w-full sm:w-auto" onClick={check} disabled={selected === null}>
          {t("rightsPage.check")}
        </button>
      ) : (
        <button type="button" className="btn btn-cta w-full sm:w-auto" onClick={next}>
          {isLast ? t("rightsPage.seeScore") : t("rightsPage.next")}
        </button>
      )}
    </div>
  );
}