import { expect, test } from "@playwright/test";
import { PAGES, setLang, watch } from "./helpers";

const XSS = "<script>alert(1)</script>";

test.describe("@safe pages", () => {
  for (const [key, p] of Object.entries(PAGES)) {
    for (const lang of ["fr", "en"] as const) {
      test(`${key} ${lang} se charge sans erreur`, async ({ page }) => {
        await setLang(page, lang);
        const w = watch(page);
        const res = await page.goto(p[lang]);
        expect(res?.status()).toBeLessThan(400);
        await expect(page.locator("main")).toBeVisible();
        await expect(page.locator("html")).toHaveAttribute("lang", lang);
        await page.reload();
        await expect(page.locator("main")).toBeVisible();
        w.check();
      });
    }
  }

  test("liens internes et sitemap", async ({ page, request }) => {
    const sm = await request.get("/sitemap.xml");
    expect(sm.status()).toBe(200);
    const locs = [...(await sm.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]!).pathname);
    expect(locs.length).toBeGreaterThan(5);
    const links = new Set(locs);
    for (const lang of ["fr", "en"] as const) {
      await setLang(page, lang);
      await page.goto(PAGES.home[lang]);
      await expect(page.locator("main")).toBeVisible();
      for (const href of await page.locator("a[href^='/']").evaluateAll((as) => as.map((a) => a.getAttribute("href")!))) links.add(href.split("#")[0]!);
    }
    for (const href of links) {
      const r = await request.get(href);
      expect(r.status(), href).toBeLessThan(400);
    }
  });

  test("sélecteur FR/EN et bouton retour", async ({ page }) => {
    await setLang(page, "fr");
    await page.goto("/la-casquette");
    await page.getByRole("link", { name: "EN", exact: true }).first().click();
    await expect(page).toHaveURL(/\/en\/the-cap$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/la-casquette$/);
    await page.goForward();
    await expect(page).toHaveURL(/\/en\/the-cap$/);
  });

  test("en-têtes de sécurité", async ({ request }) => {
    const h = (await request.get("/")).headers();
    expect(h["x-frame-options"]).toBe("DENY");
    expect(h["x-content-type-options"]).toBe("nosniff");
    expect(h["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  });

  test("/dashboard sans connexion renvoie vers la connexion", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login/);
  });

  test("/dashboard/objectifs sans connexion renvoie vers la connexion", async ({ page }) => {
    await page.goto("/dashboard/objectifs");
    await expect(page).toHaveURL(/\/login/);
  });
});

test.describe("@safe page casquette", () => {
  test("quantités absurdes et clics frénétiques", async ({ page }) => {
    await setLang(page, "fr");
    const w = watch(page);
    await page.goto("/la-casquette");
    const more = page.getByRole("button", { name: "Augmenter la quantité" });
    const less = page.getByRole("button", { name: "Diminuer la quantité" });
    if (!(await more.isVisible())) test.skip(true, "Série épuisée : pas de sélecteur de quantité");
    const qty = more.locator("xpath=preceding-sibling::span[1]");
    await expect(qty).toHaveText("1");
    await expect(less).toBeDisabled(); // 0 et -1 impossibles
    for (let i = 0; i < 40; i++) if (await more.isEnabled()) await more.click(); // vers 999
    const max = Number(await qty.textContent());
    expect(max).toBeGreaterThanOrEqual(1);
    expect(max).toBeLessThanOrEqual(10);
    await expect(more).toBeDisabled();
    for (let i = 0; i < 40; i++) if (await less.isEnabled()) await less.click();
    await expect(qty).toHaveText("1");
    // ?quantity= absurdes dans l'URL : la page reste cohérente
    for (const q of ["0", "-1", "999", "abc", ""]) {
      await page.goto(`/la-casquette?quantity=${q}`);
      await expect(qty).toHaveText("1");
    }
    w.check();
  });
});

test.describe("@safe formulaires (jamais de soumission valide)", () => {
  test("formulaire Bonjour", async ({ page }) => {
    await setLang(page, "fr");
    const w = watch(page);
    let posted = false;
    page.on("request", (r) => { if (r.method() === "POST" && r.url().includes("_serverFn")) posted = true; });
    await page.goto("/bonjour");
    const send = page.getByRole("button", { name: "Envoyer", exact: true });
    // The first click can land before hydration; retry until the form reacts.
    await expect(async () => { await send.click(); await expect(page.getByText("Ton prénom ?")).toBeVisible({ timeout: 1000 }); }).toPass();
    await expect(page.getByText("Choisis un sujet")).toBeVisible();
    await page.locator("#prenom").fill(XSS + " 🧢🔥");
    await page.locator("#email").fill("pas-un-email");
    await page.locator("#message").fill("x".repeat(5000) + XSS);
    await send.click();
    await expect(page.getByText("Email invalide")).toBeVisible();
    await page.locator("#email").fill(`${XSS}@`);
    await send.click();
    await expect(page.getByText("Email invalide")).toBeVisible();
    expect(posted, "aucun envoi au serveur").toBe(false);
    w.check();
  });

  test("liste d'attente (si série épuisée)", async ({ page }) => {
    await setLang(page, "fr");
    const w = watch(page);
    await page.goto("/la-casquette");
    const input = page.locator("#waitlist-email");
    if (!(await input.isVisible())) test.skip(true, "Série en vente : pas de liste d'attente affichée");
    for (const bad of ["", "pas-un-email", XSS]) {
      await input.fill(bad);
      await page.getByRole("button", { name: "Me prévenir" }).click();
      expect(await input.evaluate((el: HTMLInputElement) => el.validity.valid)).toBe(false);
    }
    w.check();
  });
});

test.describe("@safe newsletter", () => {
  for (const lang of ["fr", "en"] as const) {
    test(`newsletter invalide sans envoi ${lang}`, async ({ page }) => {
      await setLang(page, lang);
      await page.goto(PAGES.home[lang]);
      const footer = page.getByRole("contentinfo");
      const email = footer.getByRole("textbox", { name: "Email", exact: true });
      const subscribe = footer.getByRole("button", { name: lang === "fr" ? "S'abonner" : "Subscribe", exact: true });
      const writes: string[] = [];
      page.on("request", request => { if (request.method() === "POST") writes.push(request.url()); });
      await subscribe.click();
      await expect(email).toBeFocused();
      for (const value of ["not-an-email", "😀", "<script>alert(1)</script>"]) {
        await email.fill(value);
        await subscribe.click();
        expect(await email.evaluate(el => (el as HTMLInputElement).validity.valid)).toBe(false);
      }
      expect(writes).toEqual([]);
      await expect(email).toHaveAttribute("maxlength", "255");
    });
  }
});
