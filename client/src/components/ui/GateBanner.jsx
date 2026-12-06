import { Link } from "react-router-dom";
import { Lock } from "lucide-react";

export default function GateBanner({
  message = "Sign in free to see the full draft",
}) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-card border border-primary/40 bg-primary/10 p-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="flex items-center gap-2 font-semibold">
        <Lock size={20} aria-hidden="true" />
        {message}
      </p>
      <Link to="/login" state={{ from: "/start" }} className="btn btn-cta w-full sm:w-auto">
        Sign in free
      </Link>
    </div>
  );
}