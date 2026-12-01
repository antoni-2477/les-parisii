import { createFileRoute } from "@tanstack/react-router";
import { MonogramPage } from "@/components/pages/MonogramPage";
import { pageHead } from "@/i18n";

export const Route = createFileRoute("/paris-en-cinq-lettres")({ staticData: { sitemap: true },
  head: () => pageHead("monogram", "fr", { type: "article" }),
  component: MonogramPage,
});
