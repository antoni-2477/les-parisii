import { expect, type Page } from "@playwright/test";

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
} as const;

/** Pin the language so the first-visit redirect does not move us. */
export async function setLang(page: Page, lang: "fr" | "en") {
  await page.addInitScript((l) => localStorage.setItem("lang", l), lang);
}

/** Collects console errors, page errors and any alert() popup. */
export function watch(page: Page) {
  const errors: string[] = [];
  const dialogs: string[] = [];
  page.on("console", (m) => { if (m.type() === "error" && !/Content Security Policy|Report Only|stripe|favicon/i.test(m.text())) errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("dialog", async (d) => { dialogs.push(d.message()); await d.dismiss(); });
  return { errors, dialogs, check: () => { expect(dialogs, "aucune popup").toEqual([]); expect(errors, "aucune erreur console").toEqual([]); } };
}
