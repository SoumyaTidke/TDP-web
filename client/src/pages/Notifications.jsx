import { useState } from "react";
import { useTranslation } from "react-i18next";
import Breadcrumbs from "../components/ui/Breadcrumbs";

export default function Notifications() {
  const { t } = useTranslation();
  const items = t("notif.items", { returnObjects: true });
  const [read, setRead] = useState([]);

  return (
    <div className="max-w-2xl space-y-6">
      <Breadcrumbs items={[{ label: t("nav.home"), to: "/" }, { label: t("notif.title") }]} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">{t("notif.title")}</h1>
        {items.length > 0 && (
          <button type="button" className="btn btn-outline" onClick={() => setRead(items.map((i) => i.id))}>
            {t("notif.markAll")}
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <p className="text-muted">{t("notif.empty")}</p>
      ) : (
        <ul className="space-y-3">
          {items.map((n) => {
            const isRead = read.includes(n.id);
            return (
              <li key={n.id} className={`card flex items-start gap-3 ${isRead ? "opacity-70" : "border-primary"}`}>
                {!isRead && (
                  <span className="mt-1 rounded-full bg-primary/15 px-2 py-0.5 text-xs font-semibold text-primary">
                    {t("notif.unread")}
                  </span>
                )}
                <p>{n.text}</p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}