import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

// type = "notFound" (404) or "server" (500)
export default function ErrorPage({ type = "notFound" }) {
  const { t } = useTranslation();
  return (
    <div className="mx-auto max-w-lg space-y-4 py-10 text-center">
      <h1 className="text-3xl font-bold">{t(`errors.${type}.title`)}</h1>
      <p className="text-muted">{t(`errors.${type}.text`)}</p>
      <Link to="/" className="btn btn-primary">
        {t("errors.back")}
      </Link>
    </div>
  );
}