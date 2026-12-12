import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "@playwright/test";
import { PAGES, setLang } from "./helpers";

const audited = ["home", "cap", "hello", "shipping", "terms", "legal", "privacy"] as const;
test.describe("@safe accessibilité", () => {
  for (const key of audited) for (const lang of ["fr", "en"] as const) {
    test(`WCAG 2.1 AA ${key} ${lang}`, async ({ page }, info) => {
      await setLang(page, lang);
      await page.goto(PAGES[key][lang]);
      await expect(page.getByRole("main")).toBeVisible();
      await expect(page.getByRole("button", { name: lang === "fr" ? "S'abonner" : "Subscribe", exact: true })).toBeVisible();
      const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      await info.attach("axe.json", { body: JSON.stringify(result, null, 2), contentType: "application/json" });
      expect(result.violations, `${PAGES[key][lang]} : ${result.violations.map(v => v.id).join(", ")}`).toEqual([]);
    });
  }
  for (const lang of ["fr", "en"] as const) {
    test(`navigation clavier ${lang}`, async ({ page }, info) => {
      await setLang(page, lang);
      await page.goto(PAGES.cap[lang]);
      await expect(page.getByRole("banner")).toHaveAttribute("data-interactive", "true");
      const mobile = info.project.name === "mobile";
      const names = mobile
        ? ["Menu", "EN", lang === "fr" ? "Ajouter au panier" : "Add to bag", lang === "fr" ? "Augmenter la quantité" : "Increase quantity"]
        : [lang === "fr" ? "La Casquette" : "The Cap", "EN", lang === "fr" ? "Ajouter au panier" : "Add to bag", lang === "fr" ? "Augmenter la quantité" : "Increase quantity"];
      const seen = new Set<string>();
      for (let i = 0; i < 50; i++) {
        await page.keyboard.press("Tab");
        const active = page.locator(":focus");
        const name = await active.evaluate(el => el.getAttribute("aria-label") || el.textContent?.trim() || "");
        if (names.includes(name)) {
          const style = await active.evaluate(el => ({ outline: getComputedStyle(el).outlineStyle, width: getComputedStyle(el).outlineWidth, shadow: getComputedStyle(el).boxShadow }));
          expect(style.outline !== "none" && style.width !== "0px" || style.shadow !== "none", `focus visible : ${name}`).toBeTruthy();
          seen.add(name);
        }
        if (seen.size === names.length) break;
      }
      expect([...seen].sort()).toEqual([...names].sort());
      const menu = mobile ? page.getByRole("button", { name: names[0], exact: true }) : page.getByRole("navigation", { name: lang === "fr" ? "Menu principal" : "Main menu", exact: true }).getByRole("link", { name: "Les Parisii", exact: true });
      await menu.focus();
      if (mobile) await page.keyboard.press("Enter");
      const nav = mobile ? page.getByRole("navigation", { name: lang === "fr" ? "Menu mobile" : "Mobile menu", exact: true }) : page.getByRole("list", { name: "Les Parisii", exact: true });
      await expect(nav).toBeVisible();
      if (mobile) await page.keyboard.press("Tab");
      await page.keyboard.press("Escape");
      await expect(nav).not.toBeVisible();
      await page.goto(PAGES.hello[lang]);
      await expect(page.getByRole("main")).toBeVisible();
      await expect(page.getByRole("banner")).toHaveAttribute("data-interactive", "true");
      const subject = page.getByRole("group", { name: lang === "fr" ? "Sujet" : "Subject", exact: true }).getByRole("button", { name: lang === "fr" ? "Ma commande" : "My order", exact: true });
      await expect(async () => {
        await subject.focus();
        await page.keyboard.press("Enter");
        await expect(subject).toHaveAttribute("aria-pressed", "true");
      }).toPass();
      await expect(page.getByLabel(lang === "fr" ? "Numéro de commande" : "Order number", { exact: true })).toBeVisible();
      // Restart at the top before traversing all fields with Tab.
      await page.getByRole("link", { name: lang === "fr" ? "Les Parisii — accueil" : "Les Parisii — home", exact: true }).focus();
      const inputs = page.getByRole("main").locator("input:not([type=hidden]):not([tabindex='-1']), textarea, select");
      const ids = await inputs.evaluateAll(els => els.filter(el => getComputedStyle(el).display !== "none").map(el => el.id));
      const reached = new Set<string>();
      for (let i = 0; i < 60; i++) {
        await page.keyboard.press("Tab");
        const active = page.locator(":focus");
        const id = await active.getAttribute("id");
        if (id && ids.includes(id)) {
          const outline = await active.evaluate(el => getComputedStyle(el).outlineStyle);
          expect(outline, `focus ${id}`).not.toBe("none");
          reached.add(id);
        }
        if (reached.size === ids.length) break;
      }
      expect([...reached].sort()).toEqual([...ids].sort());
      const newsletter = page.getByRole("contentinfo").getByRole("textbox", { name: "Email", exact: true });
      for (let i = 0; i < 40; i++) {
        await page.keyboard.press("Tab");
        if (await newsletter.evaluate(el => el === document.activeElement)) break;
      }
      await expect(newsletter).toBeFocused();
      const outline = await newsletter.evaluate(el => getComputedStyle(el).outlineStyle);
      expect(outline).not.toBe("none");
    });
  }
});
