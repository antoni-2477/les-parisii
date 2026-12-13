import { createFileRoute } from "@tanstack/react-router";
import { ProductPage } from "@/components/pages/ProductPage";
import { pageHead } from "@/i18n";

export const Route = createFileRoute("/la-casquette")({ staticData: { sitemap: true },
  head: () => pageHead("cap", "fr", { image: true }),
  component: ProductPage,
});
