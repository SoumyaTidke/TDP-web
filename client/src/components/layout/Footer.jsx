import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { APP_NAME } from "../../config/app";

export default function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto max-w-[1200px] px-4 py-8">
        <p className="mb-4 rounded-input border border-warning/50 bg-warning/10 p-3 text-sm">
          <strong>{t("footer.disclaimerLabel")}</strong>
          {t("footer.disclaimer")}
        </p>
        <nav aria-label={t("footer.label")} className="mb-4 flex flex-wrap gap-4 text-sm">
          <Link to="/about" className="text-primary underline">{t("footer.about")}</Link>
          <Link to="/contact" className="text-primary underline">{t("footer.contact")}</Link>
          <Link to="/privacy" className="text-primary underline">{t("footer.privacy")}</Link>
          <Link to="/terms" className="text-primary underline">{t("footer.terms")}</Link>
        </nav>
        <p className="text-sm text-muted">
          © {new Date().getFullYear()} {APP_NAME}
        </p>
      </div>
    </footer>
  );
}