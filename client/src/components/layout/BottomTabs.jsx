import { NavLink } from "react-router-dom";
import { Home, Scale, FilePlus2, FolderOpen } from "lucide-react";
import { useTranslation } from "react-i18next";

const tabs = [
  { to: "/", key: "nav.home", Icon: Home },
  { to: "/rights", key: "nav.rightsShort", Icon: Scale },
  { to: "/start", key: "nav.start", Icon: FilePlus2 },
  { to: "/cases", key: "nav.cases", Icon: FolderOpen },
];

export default function BottomTabs() {
  const { t } = useTranslation();
  return (
    <nav
      aria-label={t("nav.bottom")}
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface lg:hidden"
    >
      <ul className="grid grid-cols-4">
        {tabs.map(({ to, key, Icon }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                `flex min-h-[56px] flex-col items-center justify-center gap-1 text-xs font-medium ${
                  isActive ? "text-primary" : "text-muted"
                }`
              }
            >
              <Icon size={22} aria-hidden="true" />
              {t(key)}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}