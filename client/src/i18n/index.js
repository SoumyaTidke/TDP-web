import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./locales/en.json";
import hi from "./locales/hi.json";
import enWz from "./locales/en.wz.json";
import hiWz from "./locales/hi.wz.json";
import enS5 from "./locales/en.s5.json";
import hiS5 from "./locales/hi.s5.json";
import enS6 from "./locales/en.s6.json";
import hiS6 from "./locales/hi.s6.json";

let saved = null;
try {
  saved = localStorage.getItem("lang");
} catch (e) {
  saved = null;
}

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: { ...en, ...enWz, ...enS5, ...enS6 } },
    hi: { translation: { ...hi, ...hiWz, ...hiS5, ...hiS6 } },
  },
  lng: saved === "hi" ? "hi" : "en",
  fallbackLng: "en",
  interpolation: { escapeValue: false },
});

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