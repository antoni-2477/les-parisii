import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ACTIVE_SECURITY_HEADERS, applySecurityHeaders, CONTENT_SECURITY_POLICY_REPORT_ONLY } from "@/lib/security-headers";

describe("Vercel security headers", () => {
  it("sets the active protections and keeps CSP report-only", () => {
    const response = applySecurityHeaders(new Response("ok"));
    expect(response.headers.get("X-Frame-Options")).toBe("DENY");
    expect(response.headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(response.headers.get("Referrer-Policy")).toBe("strict-origin-when-cross-origin");
    expect(response.headers.get("Permissions-Policy")).toContain("camera=()");
    expect(response.headers.get("Permissions-Policy")).toContain('payment=(self "https://checkout.stripe.com"');
    expect(response.headers.get("Content-Security-Policy")).toBeNull();
    expect(response.headers.get("Content-Security-Policy-Report-Only")).toContain("frame-ancestors 'none'");
  });
  it("allows embedded Stripe, Supabase REST and realtime websockets", () => {
    expect(CONTENT_SECURITY_POLICY_REPORT_ONLY).toContain("frame-src 'self' https://js.stripe.com https://checkout.stripe.com");
    expect(CONTENT_SECURITY_POLICY_REPORT_ONLY).toContain("https://*.supabase.co wss://*.supabase.co");
  });
  it("applies the same headers to every Vercel response, including static files", () => {
    const config = JSON.parse(readFileSync("vercel.json", "utf8")) as {
      headers: { source: string; headers: { key: string; value: string }[] }[];
    };
    const rule = config.headers[0];
    expect(rule?.source).toBe("/(.*)");
    const values = Object.fromEntries(rule?.headers.map((header) => [header.key, header.value]) ?? []);
    for (const [key, value] of Object.entries(ACTIVE_SECURITY_HEADERS)) expect(values[key]).toBe(value);
    expect(values["Content-Security-Policy-Report-Only"]).toBe(CONTENT_SECURITY_POLICY_REPORT_ONLY);
    expect(values["Content-Security-Policy"]).toBeUndefined();
  });
});
