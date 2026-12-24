/*
  The English texts are the keys. They contain dots and colons, so both separators
  are off: with the default one, everything before a colon is taken for the name of
  a namespace and disappears from the page.
*/
import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import XHR from "i18next-xhr-backend";

import translationEn from "./locales/en/translation.json";

i18n
  .use(XHR)
  .use(LanguageDetector)
  .init({
    debug: false,
    lng: "en",
    fallbackLng: "en",

    keySeparator: false,
    nsSeparator: false,
    interpolation: {
      escapeValue: false,
    },

    resources: {
      en: {
        translations: translationEn,
      },
    },
    ns: ["translations"],
    defaultNS: "translations",
  });

export default i18n;
