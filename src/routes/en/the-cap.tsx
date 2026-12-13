import { createFileRoute } from "@tanstack/react-router";
import { ProductPage } from "@/components/pages/ProductPage";
import { pageHead } from "@/i18n";

export const Route = createFileRoute("/en/the-cap")({ staticData: { sitemap: true },
  head: () => pageHead("cap", "en", { image: true }),
  component: ProductPage,
});
