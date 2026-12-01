import { createFileRoute } from "@tanstack/react-router";
import { ParisiiPage } from "@/components/pages/ParisiiPage";
import { pageHead } from "@/i18n";

export const Route = createFileRoute("/en/les-parisii")({ staticData: { sitemap: true },
  head: () => pageHead("parisii", "en", { type: "article" }),
  component: ParisiiPage,
});
