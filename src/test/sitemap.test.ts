import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";
import { routeTree } from "@/routeTree.gen";
import { sitemapStaticPaths } from "@/lib/sitemap";

describe("sitemap", () => {
  it("lists only the public pages", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(sitemapStaticPaths(router)).toEqual(["/", "/bonjour", "/cgv", "/confidentialite", "/en", "/en/hello", "/en/legal-notice", "/en/les-parisii", "/en/manifesto", "/en/paris-in-five-letters", "/en/privacy", "/en/shipping", "/en/terms", "/en/the-cap", "/la-casquette", "/les-parisii", "/livraison", "/manifeste", "/mentions-legales", "/paris-en-cinq-lettres"]);
  });
});
