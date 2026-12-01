import { createFileRoute } from "@tanstack/react-router";
import { ShippingPage } from "@/components/pages/ShippingPage";
import { pageHead } from "@/i18n";

export const Route = createFileRoute("/en/shipping")({ staticData: { sitemap: true },
  head: () => pageHead("shipping", "en"),
  component: ShippingPage,
});
