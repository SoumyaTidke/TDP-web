import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import GateBanner from "../ui/GateBanner";
import Skeleton from "../ui/Skeleton";
import { api } from "../../lib/api";

export default function StepChecklist({ type, ticked, onToggle, signedIn, onBack, onNext }) {
  const { t } = useTranslation();
  const [list, setList] = useState(null); // { common, specific }
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!signedIn) return;
    let live = true;
    api
      .get(`/checklists/${type}`)
      .then((r) => live && setList(r))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [signedIn, type]);

  const nav = (
    <div className="flex flex-col-reverse gap-3 sm:flex-row">
      <button type="button" className="btn btn-outline" onClick={onBack}>
        {t("wizard.fields.back")}
      </button>
      <button type="button" className="btn btn-primary" onClick={onNext}>
        {t("wizard.fields.next")}
      </button>
    </div>
  );

  if (!signedIn) {
    return (
      <div className="space-y-4">
        <GateBanner message={t("wz.gateChecklist")} />
        {nav}
      </div>
    );
  }

  if (failed) {
    return (
      <div className="space-y-4">
        <p role="alert" className="text-danger">{t("s8.loadError")}</p>
        {nav}
      </div>
    );
  }

  if (!list || list.gated) {
    return (
      <div className="space-y-3" role="status" aria-label={t("s8.loading")}>
        <Skeleton className="h-8 w-1/3" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
    );
  }

  const all = [...list.common, ...list.specific];
  const done = all.filter((i) => ticked.includes(i.id)).length;

  const group = (title, items) =>
    items.length > 0 && (
      <fieldset className="space-y-2">
        <legend className="mb-2 font-heading text-lg font-bold">{title}</legend>
        {items.map((item) => (
          <label
            key={item.id}
            className="flex min-h-[48px] cursor-pointer items-start gap-3 rounded-input border border-line bg-surface px-4 py-3"
          >
            <input
              type="checkbox"
              checked={ticked.includes(item.id)}
              onChange={() => onToggle(item.id)}
              className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--primary)]"
            />
            <span lang="en" className={ticked.includes(item.id) ? "text-muted line-through" : ""}>{item.text}</span>
          </label>
        ))}
      </fieldset>
    );

  return (
    <div className="space-y-5">
      <p
        role="status"
        aria-live="polite"
        className="inline-block rounded-full bg-primary/15 px-4 py-1 text-sm font-semibold text-primary"
      >
        {t("wz.collected", { done, total: all.length })}
      </p>
      {group(t("wz.commonItems"), list.common)}
      {group(t("wz.specificItems"), list.specific)}
      {nav}
    </div>
  );
}