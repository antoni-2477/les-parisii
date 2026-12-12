import { expect, test, type FrameLocator } from "@playwright/test";
import { setLang } from "./helpers";

test.describe.configure({ mode: "serial" });

test.describe("@full parcours réels (mode test Stripe uniquement)", () => {
  test.skip(({ browserName }, info) => info.project.name !== "desktop Chrome", "Une seule exécution réelle");

  test.beforeAll(async ({ request }) => {
    const html = await (await request.get("/la-casquette")).text();
    const scripts = [...html.matchAll(/src="(\/[^"]+\.js)"/g)].map((m) => m[1]!);
    let bundle = html;
    for (const s of scripts) bundle += await (await request.get(s)).text();
    if (/pk_live_/.test(bundle)) throw new Error("Clé Stripe live détectée : tests « full » refusés.");
    if (!/pk_test_/.test(bundle)) throw new Error("Aucune clé Stripe de test trouvée : tests « full » refusés.");
  });

  const stripe = (page: import("@playwright/test").Page): FrameLocator => page.frameLocator("iframe[src*='stripe.com']").first();

  test("abandon de paiement puis retour", async ({ page }) => {
    await setLang(page, "fr");
    await page.goto("/la-casquette");
    await page.getByRole("button", { name: "Ajouter au panier" }).click();
    await expect(stripe(page).getByLabel(/e-?mail/i)).toBeVisible({ timeout: 30_000 });
    await page.getByRole("button", { name: "Fermer le paiement" }).click();
    await expect(page.getByRole("button", { name: "Ajouter au panier" })).toBeVisible();
  });

  test("paiement test complet 4242", async ({ page }) => {
    await setLang(page, "fr");
    await page.goto("/la-casquette");
    await page.getByRole("button", { name: "Ajouter au panier" }).click();
    const f = stripe(page);
    await f.getByLabel(/e-?mail/i).fill("e2e-test@example.com");
    await f.getByLabel(/nom|name/i).first().fill("Test Playwright");
    await f.getByLabel(/adresse|address/i).first().fill("10 rue de Rivoli");
    await f.getByLabel(/code postal|postal/i).fill("75001");
    await f.getByLabel(/ville|city/i).fill("Paris");
    await f.getByLabel(/numéro de carte|card number/i).fill("4242 4242 4242 4242");
    await f.getByLabel(/expiration/i).fill("12 / 34");
    await f.getByLabel(/CVC/i).fill("123");
    await f.getByRole("button", { name: /payer|pay/i }).click();
    await expect(page).toHaveURL(/\/commande\/confirmation\?session_id=cs_test_/, { timeout: 60_000 });
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("envoi valide du formulaire Bonjour", async ({ page }) => {
    await setLang(page, "fr");
    await page.goto("/bonjour");
    await page.locator("#prenom").fill("Playwright");
    await page.locator("#email").fill("e2e-test@example.com");
    await page.getByRole("button", { name: "Autre", exact: true }).click();
    await page.locator("#message").fill("Message automatique de test Playwright, à ignorer.");
    await page.getByRole("button", { name: "Envoyer", exact: true }).click();
    await expect(page.getByRole("status")).toHaveText("Bien reçu. On revient vers toi vite.");
  });
});
