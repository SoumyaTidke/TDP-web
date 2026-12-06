
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Breadcrumbs from "../components/ui/Breadcrumbs";
import Skeleton from "../components/ui/Skeleton";
import { api } from "../lib/api";
import { fmtDate } from "../lib/caseUtils";

export default function Notifications() {
  const { t } = useTranslation();
  const [items, setItems] = useState(null);
  const [failed, setFailed] = useState(false);
  const [now, setNow] = useState(null);

  useEffect(() => {
    let live = true;

    api
      .get("/reminders")
      .then((r) => {
        if (live) {
          setItems(r.items);
          setNow(Date.now());
        }
      })
      .catch(() => {
        if (live) setFailed(true);
      });

    return () => {
      live = false;
    };
  }, []);

  return (
    <div className="max-w-2xl space-y-6">
      <Breadcrumbs
        items={[
          { label: t("nav.home"), to: "/" },
          { label: t("notif.title") },
        ]}
      />

      <h1 className="text-3xl font-bold">{t("notif.title")}</h1>

      {failed && (
        <p role="alert" className="text-danger">
          {t("s8.loadError")}
        </p>
      )}

      {!failed && items === null && (
        <Skeleton className="h-20 w-full" />
      )}

      {items && items.length === 0 && (
        <p className="text-muted">{t("s8.noReminders")}</p>
      )}

      {items && items.length > 0 && (
        <ul className="space-y-3">
          {items.map((r) => {
            const code = `C-${String(r.caseId).padStart(3, "0")}`;
            const due =
              now !== null && new Date(r.remindAt).getTime() <= now;

            return (
              <li
                key={r.id}
                className={`card space-y-1 ${due ? "border-primary" : ""}`}
              >
                <p className="flex flex-wrap items-center gap-2 text-sm text-muted">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                      due
                        ? "bg-primary/15 text-primary"
                        : "bg-muted/15 text-muted"
                    }`}
                  >
                    {due
                      ? t("s8.reminderDue")
                      : t("s8.reminderScheduled")}
                  </span>

                  {fmtDate(r.remindAt)} ·{" "}
                  <Link
                    to={`/cases/${code}`}
                    className="font-semibold text-primary underline"
                  >
                    {code}
                  </Link>
                </p>

                <p>{r.message}</p>
              </li>
            );
          })}
        </ul>
      )}

      <p className="text-sm text-muted">{t("s8.reminderNote")}</p>
    </div>
  );
}
