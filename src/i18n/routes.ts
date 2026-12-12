export type Lang = "fr" | "en";
export const LANGS: readonly Lang[] = ["fr", "en"];
export const SITE_URL = (import.meta.env["VITE_SITE_URL"] as string | undefined)?.replace(/\/+$/, "") || "http://localhost:8080";

/** Single FR ↔ EN URL map: switcher, hreflang, links and sitemap all read it. */
export const PAGES = {
  home: { fr: "/", en: "/en" },
  cap: { fr: "/la-casquette", en: "/en/the-cap" },
  parisii: { fr: "/les-parisii", en: "/en/les-parisii" },
  monogram: { fr: "/paris-en-cinq-lettres", en: "/en/paris-in-five-letters" },
  manifesto: { fr: "/manifeste", en: "/en/manifesto" },
  hello: { fr: "/bonjour", en: "/en/hello" },
  shipping: { fr: "/livraison", en: "/en/shipping" },
  terms: { fr: "/cgv", en: "/en/terms" },
  legal: { fr: "/mentions-legales", en: "/en/legal-notice" },
  privacy: { fr: "/confidentialite", en: "/en/privacy" },
  confirmation: { fr: "/commande/confirmation", en: "/en/order/confirmation" },
  unsubscribe: { fr: "/desinscription", en: "/en/unsubscribe" },
  waitlistConfirmation: { fr: "/confirmation-inscription", en: "/en/confirm-subscription" },
} as const;
export type PageKey = keyof typeof PAGES;
export type PagePath = (typeof PAGES)[PageKey][Lang];

export const isLang = (v: unknown): v is Lang => v === "fr" || v === "en";
export const langFromPath = (pathname: string): Lang => (pathname === "/en" || pathname.startsWith("/en/") ? "en" : "fr");
export const pagePath = (page: PageKey, lang: Lang): PagePath => PAGES[page][lang];

const norm = (p: string) => (p.length > 1 ? p.replace(/\/+$/, "") : p);

export function pageFromPath(pathname: string): PageKey | undefined {
  const p = norm(pathname);
  return (Object.keys(PAGES) as PageKey[]).find((k) => norm(PAGES[k].fr) === p || norm(PAGES[k].en) === p);
}

/** Equivalent URL in the other language; falls back to that language's home. */
export function switchPath(pathname: string, target: Lang): PagePath {
  return pagePath(pageFromPath(pathname) ?? "home", target);
}

export function hreflangLinks(page: PageKey) {
  return [
    { rel: "alternate", hrefLang: "fr", href: SITE_URL + PAGES[page].fr },
    { rel: "alternate", hrefLang: "en", href: SITE_URL + PAGES[page].en },
    { rel: "alternate", hrefLang: "x-default", href: SITE_URL + PAGES[page].fr },
  ];
}

/** First visit: English unless the browser prefers French. */
export function detectLang(stored: string | null, browser: readonly string[]): Lang {
  if (isLang(stored)) return stored;
  const first = browser[0]?.toLowerCase() ?? "fr";
  return first.startsWith("fr") ? "fr" : "en";
}
