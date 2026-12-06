import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useAuth } from "../../context/authContext";

export default function ProfileMenu() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Close on outside click or Esc
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const items = [
    { to: "/dashboard", label: t("menu.dashboard") },
    { to: "/cases", label: t("menu.cases") },
    { to: "/notifications", label: t("menu.notifications") },
    { to: "/profile", label: t("menu.profile") },
  ];
    if (user.role === "admin" || user.role === "reviewer") {
    items.push({ to: "/admin", label: "Admin" });
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={t("auth.menu")}
        className="btn btn-outline !px-2.5"
      >
        <span
          aria-hidden="true"
          className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-sm font-bold text-surface"
        >
          {(user.name[0] || "?").toUpperCase()}
        </span>
        <ChevronDown size={16} aria-hidden="true" />
      </button>

      {open && (
        <div className="absolute right-0 top-full z-40 mt-2 w-60 rounded-card border border-line bg-surface p-2 shadow-s3">
          <p className="truncate px-3 py-2 text-sm text-muted">{user.email}</p>
          <ul>
            {items.map((i) => (
              <li key={i.to}>
                <Link
                  to={i.to}
                  onClick={() => setOpen(false)}
                  className="block rounded-input px-3 py-3 font-medium hover:bg-primary/10"
                >
                  {i.label}
                </Link>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              logout();
            }}
            className="mt-1 block w-full rounded-input border-t border-line px-3 py-3 text-left font-medium text-danger hover:bg-danger/10"
          >
            {t("auth.logout")}
          </button>
        </div>
      )}
    </div>
  );
}