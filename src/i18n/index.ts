import i18next, { type i18n as I18n } from "i18next";
import fr from "./fr.json";
import en from "./en.json";
import type { Lang, PageKey } from "./routes";
import { hreflangLinks } from "./routes";

function make(lng: Lang): I18n {
  const inst = i18next.createInstance();
  void inst.init({ resources: { fr: { translation: fr }, en: { translation: en } }, lng, fallbackLng: "fr", interpolation: { escapeValue: false }, initAsync: false });
  return inst;
}

export const i18nByLang: Record<Lang, I18n> = { fr: make("fr"), en: make("en") };

/** head() for a public page in one language, with hreflang alternates. */
export function pageHead(page: Exclude<PageKey, "confirmation" | "unsubscribe">, lang: Lang, opts: { type?: "website" | "article" } = {}) {
  const t = i18nByLang[lang].t;
  const title = t(`meta.${page}.title`);
  const description = t(`meta.${page}.description`);
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: t(`meta.${page}.ogTitle`, { defaultValue: title }) },
      { property: "og:description", content: t(`meta.${page}.ogDescription`, { defaultValue: description }) },
      { property: "og:type", content: opts.type ?? "website" },
      { property: "og:locale", content: lang === "fr" ? "fr_FR" : "en_GB" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: hreflangLinks(page),
  };
}
