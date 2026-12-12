import { describe, expect, it } from "vitest";
import { checkoutReturnUrl } from "@/lib/checkout";
import { publicSiteOrigin } from "@/lib/site-url";

describe("server-built Stripe return URL", () => {
  it("builds the French confirmation URL from VITE_SITE_URL", () => {
    expect(checkoutReturnUrl("https://les-parisii.vercel.app", "fr"))
      .toBe("https://les-parisii.vercel.app/commande/confirmation?session_id={CHECKOUT_SESSION_ID}");
  });
  it("builds the English confirmation URL from VITE_SITE_URL", () => {
    expect(checkoutReturnUrl("https://les-parisii.vercel.app/", "en"))
      .toBe("https://les-parisii.vercel.app/en/order/confirmation?session_id={CHECKOUT_SESSION_ID}");
  });
  it("rejects a malformed or non-HTTPS configured origin", () => {
    expect(() => publicSiteOrigin("https://les-parisii.vercel.app/redirect")).toThrow("public site origin");
    expect(() => publicSiteOrigin("http://attacker.example")).toThrow();
    expect(() => publicSiteOrigin("javascript:alert(1)")).toThrow();
  });
});
