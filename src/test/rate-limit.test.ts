import { describe, expect, it } from "vitest";
import { hashIpForRateLimit, RATE_LIMITS, rateLimitMessage, requestIp } from "@/lib/rate-limit";

describe("persistent IP rate limiting", () => {
  it("applies the audited hourly limits", () => {
    expect(RATE_LIMITS).toEqual({ contact: 5, waitlist: 5, checkout: 20, ai_draft: 30, order_summary: 30 });
  });
  it("prefers Vercel's real IP header and otherwise reads forwarded IPs", () => {
    expect(requestIp(new Headers({ "x-real-ip": "203.0.113.8", "x-forwarded-for": "198.51.100.2" }))).toBe("203.0.113.8");
    expect(requestIp(new Headers({ "x-forwarded-for": "198.51.100.2, 203.0.113.8" }))).toBe("198.51.100.2");
    expect(requestIp(new Headers({ "x-forwarded-for": "not-an-ip" }))).toBe("unknown");
  });
  it("stores only a keyed SHA-256 HMAC, never a plaintext IP", async () => {
    const hash = await hashIpForRateLimit("203.0.113.8", "server-secret");
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
    expect(hash).not.toContain("203.0.113.8");
    expect(hash).toBe(await hashIpForRateLimit("203.0.113.8", "server-secret"));
    expect(hash).not.toBe(await hashIpForRateLimit("203.0.113.8", "another-secret"));
  });
  it("has a polite error in French and English", () => {
    expect(rateLimitMessage("fr")).toContain("Réessaie dans une heure");
    expect(rateLimitMessage("en")).toContain("try again in an hour");
  });
});
