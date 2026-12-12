import Stripe from "stripe";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createStripeClient, getStripeServerEnvironment, verifyWebhook } from "@/lib/stripe.server";

afterEach(() => vi.unstubAllEnvs());
describe("direct Stripe account", () => {
  it("derives sandbox from the secret key", () => {
    vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_unit");
    expect(getStripeServerEnvironment()).toBe("sandbox");
  });
  it("derives live from the secret key", () => {
    vi.stubEnv("STRIPE_SECRET_KEY", "sk_live_unit");
    expect(getStripeServerEnvironment()).toBe("live");
  });
  it("refuses a missing or invalid key, rather than defaulting to live", () => {
    vi.stubEnv("STRIPE_SECRET_KEY", "");
    expect(getStripeServerEnvironment).toThrow("STRIPE_SECRET_KEY");
    vi.stubEnv("STRIPE_SECRET_KEY", "wrong");
    expect(getStripeServerEnvironment).toThrow("sk_test_");
  });
  it("refuses mismatched browser and server environments", () => {
    vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_unit");
    expect(() => createStripeClient("live")).toThrow("same environment");
  });
  it("uses the official Stripe API, without gateway headers", async () => {
    vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_unit");
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response('{"object":"list","data":[],"has_more":false,"url":"/v1/prices"}', { status: 200 }));
    try {
      await createStripeClient("sandbox").prices.list();
      const [url, options] = fetchMock.mock.calls[0]!;
      expect(String(url)).toMatch(/^https:\/\/api\.stripe\.com\/v1\/prices/);
      const headers = new Headers(options?.headers);
      expect(headers.get("Authorization")).toBe("Bearer sk_test_unit");
      expect(headers.has("X-Connection-Api-Key")).toBe(false);
      expect(headers.has("Lovable-API-Key")).toBe(false);
    } finally { fetchMock.mockRestore(); }
  });
  it("accepts a signed webhook and rejects a modified body", async () => {
    vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_unit");
    vi.stubEnv("STRIPE_WEBHOOK_SECRET", "whsec_unit");
    const payload = JSON.stringify({ id: "evt_unit", object: "event", type: "checkout.session.completed", livemode: false, data: { object: { id: "cs_test_unit" } } });
    const signature = Stripe.webhooks.generateTestHeaderString({ payload, secret: "whsec_unit" });
    const request = (body: string) => new Request("https://example.com/api/public/payments/webhook", { method: "POST", headers: { "stripe-signature": signature }, body });
    expect((await verifyWebhook(request(payload))).id).toBe("evt_unit");
    await expect(verifyWebhook(request(payload.replace("cs_test_unit", "cs_test_other")))).rejects.toThrow();
  });
});