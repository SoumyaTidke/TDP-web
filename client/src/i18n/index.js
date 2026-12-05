import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en.json";
import hi from "./locales/hi.json";

let saved = null;
try {
  saved = localStorage.getItem("lang");
} catch (e) {
  saved = null;
}

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, hi: { translation: hi } },
  lng: saved === "hi" ? "hi" : "en",
  fallbackLng: "en", // missing Hindi text shows English
  interpolation: { escapeValue: false },
});

// Keep <html lang="..."> in sync (needed for accessibility)
document.documentElement.lang = i18n.language;
i18n.on("languageChanged", (lng) => {
  document.documentElement.lang = lng;
  try {
    localStorage.setItem("lang", lng);
  } catch (e) {
    /* ignore */
  }
});

export default i18n;