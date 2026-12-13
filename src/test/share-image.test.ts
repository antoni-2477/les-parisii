import { describe, expect, it } from "vitest";
import { pageHead, SHARE_IMAGE_URL } from "@/i18n";
import { SITE_URL } from "@/i18n/routes";

const tag = (h: ReturnType<typeof pageHead>, k: string) =>
  h.meta.find((m) => ("property" in m && m.property === k) || ("name" in m && m.name === k)) as { content: string } | undefined;

describe("share image", () => {
  it("is an absolute URL built from VITE_SITE_URL, 1200×630, on home and cap pages", () => {
    expect(SHARE_IMAGE_URL.startsWith(`${SITE_URL}/`)).toBe(true);
    for (const h of [pageHead("home", "fr", { image: true }), pageHead("cap", "en", { image: true })]) {
      expect(tag(h, "og:image")?.content).toBe(SHARE_IMAGE_URL);
      expect(tag(h, "twitter:image")?.content).toBe(SHARE_IMAGE_URL);
      expect(tag(h, "og:image:width")?.content).toBe("1200");
      expect(tag(h, "og:image:height")?.content).toBe("630");
    }
  });
  it("is absent from other pages", () => {
    expect(tag(pageHead("shipping", "fr"), "og:image")).toBeUndefined();
  });
});
