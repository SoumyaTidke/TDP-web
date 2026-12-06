import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/authContext";

const BOTH = ["admin", "reviewer"];
const TABS = [
  { to: "/admin", label: "Overview", end: true, roles: BOTH },
  { to: "/admin/content", label: "Content cards", roles: BOTH },
  { to: "/admin/feedback", label: "Feedback inbox", roles: BOTH },
  { to: "/admin/users", label: "Users", roles: ["admin"] },
  { to: "/admin/analytics", label: "Analytics", roles: ["admin"] },
  { to: "/admin/audit", label: "Audit log", roles: ["admin"] },
];

export default function AdminLayout() {
  const { user } = useAuth();
  const links = TABS.filter((t) => t.roles.includes(user.role));

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold">Admin</h1>
        <p className="text-sm text-muted">Signed in as {user.role}. Admin screens are in English only.</p>
      </header>
      <nav aria-label="Admin" className="flex gap-1 overflow-x-auto border-b border-line">
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.end}
            className={({ isActive }) =>
              `min-h-[44px] whitespace-nowrap border-b-2 px-4 py-2.5 font-semibold ${
                isActive ? "border-primary text-primary" : "border-transparent text-muted hover:text-ink"
              }`
            }
          >
            {l.label}
          </NavLink>
        ))}
      </nav>
      <Outlet />
    </div>
  );
}