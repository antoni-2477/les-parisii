import { createFileRoute } from "@tanstack/react-router";
import { ShippingPage } from "@/components/pages/ShippingPage";
import { pageHead } from "@/i18n";

export const Route = createFileRoute("/livraison")({ staticData: { sitemap: true },
  head: () => pageHead("shipping", "fr"),
  component: ShippingPage,
});
