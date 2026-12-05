import { Languages } from "lucide-react";
import { useTranslation } from "react-i18next";

export default function LanguageSwitch() {
  const { i18n, t } = useTranslation();
  const isHindi = i18n.language === "hi";

  return (
    <button
      type="button"
      onClick={() => i18n.changeLanguage(isHindi ? "en" : "hi")}
      className="btn btn-outline !px-3"
      aria-label={t("nav.language")}
      lang={isHindi ? "en" : "hi"}
    >
      <Languages size={20} aria-hidden="true" />
      <span className="hidden sm:inline">{isHindi ? "English" : "हिन्दी"}</span>
    </button>
  );
}