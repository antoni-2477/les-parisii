import { describe, expect, it, vi } from "vitest";
import { isOrderSummaryExpired, orderSummaryExpiredMessage, toOrderSummary } from "@/lib/checkout";
import { getStripeErrorMessage } from "@/lib/stripe.server";
import { RATE_LIMITS, rateLimitSecret } from "@/lib/rate-limit";

describe("order summary", () => {
  it("keeps only first name, postal code, city, quantity and total", () => {
    const r = toOrderSummary({
      payment_status: "paid", amount_total: 9000, currency: "eur",
      line_items: { data: [{ quantity: 2 }] },
      collected_information: { shipping_details: { name: "Marie Claire Dupont", address: { postal_code: "75011", city: "Paris" } } },
    });
    expect(r).toEqual({ paid: true, quantity: 2, total: 90, currency: "eur", firstName: "Marie", postalCode: "75011", city: "Paris" });
    expect(JSON.stringify(r)).not.toContain("Dupont");
  });
  it("refuses sessions older than 24 hours", () => {
    const now = Date.UTC(2026, 0, 2);
    expect(isOrderSummaryExpired(now / 1000 - 23 * 3600, now)).toBe(false);
    expect(isOrderSummaryExpired(now / 1000 - 25 * 3600, now)).toBe(true);
    expect(orderSummaryExpiredMessage("fr")).toBe("Cette confirmation n'est plus disponible, tu as reçu le détail par email.");
  });
  it("limits order summaries to 30 per hour", () => expect(RATE_LIMITS.order_summary).toBe(30));
});

describe("stripe errors", () => {
  it("never exposes raw Stripe details to the browser", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const err = { message: "No such price", type: "invalid_request_error", code: "resource_missing", requestId: "req_123" };
    const fr = getStripeErrorMessage(err, "fr");
    expect(fr).toBe("Le paiement n'a pas pu démarrer. Réessaie dans un instant.");
    expect(getStripeErrorMessage(err, "en")).toBe("Payment could not start. Please try again in a moment.");
    expect(fr).not.toMatch(/req_123|resource_missing|No such price/);
    expect(spy).toHaveBeenCalledWith("Stripe request failed", err);
    spy.mockRestore();
  });
});

describe("rate limit secret", () => {
  it("uses RATE_LIMIT_SECRET when set", () => {
    const warn = vi.fn();
    expect(rateLimitSecret({ RATE_LIMIT_SECRET: "own", SUPABASE_SERVICE_ROLE_KEY: "srk" }, warn)).toBe("own");
    expect(warn).not.toHaveBeenCalled();
  });
  it("falls back to the service role key with a warning", () => {
    const warn = vi.fn();
    expect(rateLimitSecret({ SUPABASE_SERVICE_ROLE_KEY: "srk" }, warn)).toBe("srk");
    expect(warn).toHaveBeenCalledOnce();
  });
});
