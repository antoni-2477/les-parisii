import { createFileRoute } from "@tanstack/react-router";
import { MonogramPage } from "@/components/pages/MonogramPage";
import { pageHead } from "@/i18n";

export const Route = createFileRoute("/en/paris-in-five-letters")({ staticData: { sitemap: true },
  head: () => pageHead("monogram", "en", { type: "article" }),
  component: MonogramPage,
});
