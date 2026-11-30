import { describe, expect, it } from "vitest";
import { normalizeEmail, remainingStock, waitlistEmailFromCheckout, waitlistToCsv } from "@/lib/waitlist";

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
