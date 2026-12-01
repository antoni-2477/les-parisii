import { createFileRoute } from "@tanstack/react-router";
import { ManifestoPage } from "@/components/pages/ManifestoPage";
import { pageHead } from "@/i18n";

export const Route = createFileRoute("/manifeste")({ staticData: { sitemap: true },
  head: () => pageHead("manifesto", "fr", { type: "article" }),
  component: ManifestoPage,
});
