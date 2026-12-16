import { describe, expect, it } from "vitest";
import fr from "@/i18n/fr.json";
import en from "@/i18n/en.json";
import { detectLang, hreflangLinks, langFromPath, switchPath } from "@/i18n/routes";
import { confirmationEmail, shippedEmail } from "@/lib/orders";

const keys = (o: unknown, p = ""): string[] =>
  o && typeof o === "object" ? Object.entries(o).flatMap(([k, v]) => keys(v, `${p}${k}.`)) : [p];

describe("i18n", () => {
  it("fr.json and en.json have the same keys", () => {
    expect(keys(en).sort()).toEqual(keys(fr).sort());
  });
  it("never translates the brand name", () => {
    expect(en.home.cards[0]?.t).toBeDefined();
    expect(JSON.stringify(en)).toContain("Les Parisii");
    expect(JSON.stringify(en)).not.toMatch(/The Parisii Cap|Parisians Cap/);
  });
  it("uses non-breaking spaces around French punctuation", () => {
    const text = JSON.stringify(fr);
    expect(text.match(/ [:;!?»]|« /g) ?? []).toEqual([]);
    expect(fr.hello.aSeries).toBeDefined();
    expect(text).toMatch(/\u00a0[:;!?»]/);
  });
  it("maps French URLs to their English twins and back", () => {
    expect(switchPath("/livraison", "en")).toBe("/en/shipping");
    expect(switchPath("/en/shipping", "fr")).toBe("/livraison");
    expect(switchPath("/la-casquette", "en")).toBe("/en/the-cap");
    expect(switchPath("/en", "fr")).toBe("/");
    expect(switchPath("/dashboard", "en")).toBe("/en");
  });
  it("reads the language from the URL", () => {
    expect(langFromPath("/en/hello")).toBe("en");
    expect(langFromPath("/bonjour")).toBe("fr");
    expect(langFromPath("/entreprise")).toBe("fr");
  });
  it("proposes English on a first visit unless the browser is French", () => {
    expect(detectLang(null, ["en-US"])).toBe("en");
    expect(detectLang(null, ["de-DE"])).toBe("en");
    expect(detectLang(null, ["fr-FR"])).toBe("fr");
    expect(detectLang("fr", ["en-US"])).toBe("fr");
  });
  it("declares fr, en and x-default alternates", () => {
    expect(hreflangLinks("shipping").map((l) => [l.hrefLang, new URL(l.href).pathname])).toEqual([["fr", "/livraison"], ["en", "/en/shipping"], ["x-default", "/livraison"]]);
  });
});

describe("customer emails by language", () => {
  const base = { customerName: "Anna Smith", quantity: 1, amountTotal: 4500, currency: "eur", address: ["1 rue X"], orderNumber: 7, seriesStart: 37, seriesEnd: 37, seriesTotal: 100 };
  it("sends the confirmation in English for an English order", () => {
    const e = confirmationEmail({ ...base, lang: "en" });
    expect(e.subject).toBe("It's paid · Cap 37 / 100");
    expect(e.html).toContain("Hi Anna.");
    expect(e.html).toContain('lang="en"');
  });
  it("keeps the French confirmation by default", () => {
    const e = confirmationEmail(base);
    expect(e.subject).toBe("C'est payé · Casquette 37 / 100");
    expect(e.html).toContain("Salut Anna.");
  });
  it("sends the shipping email in the order language", () => {
    expect(shippedEmail({ ...base, lang: "en" }, "colissimo", "AB1234").subject).toBe("Your cap is on its way");
    expect(shippedEmail(base, "colissimo", "AB1234").subject).toBe("Ta casquette est partie");
  });
});
