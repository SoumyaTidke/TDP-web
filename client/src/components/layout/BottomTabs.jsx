import { NavLink } from "react-router-dom";
import { Home, Scale, FilePlus2, FolderOpen } from "lucide-react";

const tabs = [
  { to: "/", label: "Home", Icon: Home },
  { to: "/rights", label: "Rights", Icon: Scale },
  { to: "/start", label: "Start", Icon: FilePlus2 },
  { to: "/cases", label: "Cases", Icon: FolderOpen },
];

export default function BottomTabs() {
  return (
    <nav
      aria-label="Bottom navigation"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface lg:hidden"
    >
      <ul className="grid grid-cols-4">
        {tabs.map(({ to, label, Icon }) => (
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
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}