import { Link, Outlet } from "react-router-dom";
import { useAuth } from "../context/authContext";

// Only a convenience for the screen. The SERVER enforces the real role checks.
export default function RequireRole({ roles }) {
  const { user } = useAuth();
  if (!user || !roles.includes(user.role)) {
    return (
      <div className="space-y-3">
        <h1 className="text-2xl font-bold">No access</h1>
        <p className="text-muted">Your account does not have access to this page.</p>
        <Link to="/" className="btn btn-primary">
          Go to home
        </Link>
      </div>
    );
  }
  return <Outlet />;
}