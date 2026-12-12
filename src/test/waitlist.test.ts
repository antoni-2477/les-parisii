import { describe, expect, it } from "vitest";
import { normalizeEmail, remainingStock, waitlistConfirmationEmail, waitlistEmailFromCheckout, waitlistLinks, waitlistToCsv } from "@/lib/waitlist";

describe("Waitlist rules", () => {
  it("treats the same email with different case or spaces as one", () => {
    expect(normalizeEmail("  Anna@Exemple.FR ")).toBe(normalizeEmail("anna@exemple.fr"));
  });
  it("adds a buyer only when the box was ticked and payment succeeded", () => {
    const base = { payment_status: "paid", customer_details: { email: "Client@Exemple.fr" } };
    expect(waitlistEmailFromCheckout({ ...base, metadata: { notify: "1" } })).toBe("client@exemple.fr");
    expect(waitlistEmailFromCheckout({ ...base, metadata: { notify: "0" } })).toBeNull();
    expect(waitlistEmailFromCheckout({ ...base, metadata: {} })).toBeNull();
    expect(waitlistEmailFromCheckout({ ...base, payment_status: "unpaid", metadata: { notify: "1" } })).toBeNull();
  });
  it("lowers stock by the quantity sold, never below zero", () => {
    expect(remainingStock(100, 3)).toBe(97);
    expect(remainingStock(2, 5)).toBe(0);
  });
  it("exports email, timestamp and source as CSV", () => {
    expect(waitlistToCsv([{ email: "a@b.fr", created_at: "2026-11-30T15:00:00Z", source: "achat" }]))
      .toBe('email,date_inscription,provenance\r\n"a@b.fr","2026-11-30T15:00:00Z","achat"\r\n');
  });
});

describe("waitlist double opt-in", () => {
  const confirmationToken = "11111111-1111-4111-8111-111111111111";
  const unsubscribeToken = "22222222-2222-4222-8222-222222222222";
  it("uses language-specific confirmation and unsubscribe routes on the official origin", () => {
    expect(waitlistLinks("https://les-parisii.vercel.app", "fr", confirmationToken, unsubscribeToken)).toEqual({
      confirmationUrl: `https://les-parisii.vercel.app/confirmation-inscription?token=${confirmationToken}`,
      unsubscribeUrl: `https://les-parisii.vercel.app/desinscription?token=${unsubscribeToken}`,
    });
    expect(waitlistLinks("https://les-parisii.vercel.app", "en", confirmationToken, unsubscribeToken).confirmationUrl)
      .toContain("/en/confirm-subscription?token=");
  });
  it("sends a confirmation, not an active subscription, in French and English", () => {
    const links = waitlistLinks("https://les-parisii.vercel.app", "fr", confirmationToken, unsubscribeToken);
    const fr = waitlistConfirmationEmail("fr", links.confirmationUrl, links.unsubscribeUrl);
    const en = waitlistConfirmationEmail("en", links.confirmationUrl, links.unsubscribeUrl);
    expect(fr.subject).toBe("Confirme ton inscription");
    expect(fr.html).toContain(links.confirmationUrl);
    expect(fr.html).toContain(links.unsubscribeUrl);
    expect(en.subject).toBe("Confirm your subscription");
    expect(en.html).toContain('lang="en"');
  });
});
