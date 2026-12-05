import { Link, NavLink } from "react-router-dom";
import { Scale } from "lucide-react";
import { APP_NAME } from "../../config/app";
import ThemeToggle from "./ThemeToggle";

const links = [
  { to: "/", label: "Home" },
  { to: "/how-it-works", label: "How it works" },
  { to: "/rights", label: "Know your rights" },
  { to: "/where-to-complain", label: "Where to complain" },
  { to: "/faq", label: "FAQ" },
];

export default function Navbar() {
  const linkClass = ({ isActive }) =>
    `px-3 py-2 rounded-input font-medium ${
      isActive ? "text-primary bg-primary/10" : "text-muted hover:text-ink"
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 font-heading text-xl font-bold text-primary">
          <Scale size={24} aria-hidden="true" />
          {APP_NAME}
        </Link>

        {/* Desktop links (hidden on mobile/tablet) */}
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.to === "/"} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link to="/start" className="btn btn-cta hidden sm:inline-flex">
            Start complaint
          </Link>
        </div>
      </div>
    </header>
  );
}