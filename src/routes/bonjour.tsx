import { createFileRoute } from "@tanstack/react-router";
import { HelloPage } from "@/components/pages/HelloPage";
import { pageHead } from "@/i18n";

export const Route = createFileRoute("/bonjour")({ staticData: { sitemap: true },
  head: () => pageHead("hello", "fr"),
  component: HelloPage,
});
