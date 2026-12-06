import i18n from "i18next";
import { initReactI18next } from "react-i18next";

// File names start with the language: en.json, en.wz.json, hi.s5.json ...
const files = import.meta.glob("./locales/*.json", { eager: true, import: "default" });

const resources = { en: { translation: {} }, hi: { translation: {} } };
for (const [path, json] of Object.entries(files)) {
  const lang = path.split("/").pop().split(".")[0];
  if (resources[lang]) Object.assign(resources[lang].translation, json);
}

let saved = null;
try {
  saved = localStorage.getItem("lang");
} catch (e) {
  saved = null;
}

i18n.use(initReactI18next).init({
  resources,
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