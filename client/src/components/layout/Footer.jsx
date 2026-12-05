import { Link } from "react-router-dom";
import { APP_NAME, DISCLAIMER } from "../../config/app";

export default function Footer() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto max-w-[1200px] px-4 py-8">
        <p className="mb-4 rounded-input border border-warning/50 bg-warning/10 p-3 text-sm">
          <strong>Disclaimer: </strong>
          {DISCLAIMER}
        </p>
        <nav aria-label="Footer" className="mb-4 flex flex-wrap gap-4 text-sm">
          <Link to="/about" className="text-primary underline">About</Link>
          <Link to="/contact" className="text-primary underline">Contact</Link>
          <Link to="/privacy" className="text-primary underline">Privacy</Link>
          <Link to="/terms" className="text-primary underline">Terms and disclaimer</Link>
        </nav>
        <p className="text-sm text-muted">
          © {new Date().getFullYear()} {APP_NAME}
        </p>
      </div>
    </footer>
  );
}