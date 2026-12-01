import { createFileRoute } from "@tanstack/react-router";
import { ManifestoPage } from "@/components/pages/ManifestoPage";
import { pageHead } from "@/i18n";

export const Route = createFileRoute("/en/manifesto")({ staticData: { sitemap: true },
  head: () => pageHead("manifesto", "en", { type: "article" }),
  component: ManifestoPage,
});
