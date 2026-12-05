import { Link, NavLink } from "react-router-dom";
import { Scale } from "lucide-react";
import { useTranslation } from "react-i18next";
import { APP_NAME } from "../../config/app";
import { useAuth } from "../../context/authContext";
import ThemeToggle from "./ThemeToggle";
import LanguageSwitch from "./LanguageSwitch";
import ProfileMenu from "./ProfileMenu";

const links = [
  { to: "/", key: "nav.home" },
  { to: "/how-it-works", key: "nav.howItWorks" },
  { to: "/rights", key: "nav.rights" },
  { to: "/where-to-complain", key: "nav.whereToComplain" },
  { to: "/faq", key: "nav.faq" },
];

export default function Navbar() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const linkClass = ({ isActive }) =>
    `px-3 py-2 rounded-input font-medium ${
      isActive ? "text-primary bg-primary/10" : "text-muted hover:text-ink"
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-2 px-4">
        <Link to="/" className="flex items-center gap-2 font-heading text-lg font-bold text-primary sm:text-xl">
          <Scale size={24} aria-hidden="true" />
          {APP_NAME}
        </Link>

        <nav aria-label={t("nav.main")} className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.to === "/"} className={linkClass}>
              {t(l.key)}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <LanguageSwitch />
          <ThemeToggle />
          <Link to="/start" className="btn btn-cta hidden sm:inline-flex">
            {t("nav.startComplaint")}
          </Link>
          {user ? (
            <ProfileMenu />
          ) : (
            <Link to="/login" className="btn btn-outline !px-3">
              {t("auth.login")}
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}