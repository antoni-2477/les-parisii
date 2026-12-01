import { createFileRoute } from "@tanstack/react-router";
import { HelloPage } from "@/components/pages/HelloPage";
import { pageHead } from "@/i18n";

export const Route = createFileRoute("/en/hello")({ staticData: { sitemap: true },
  head: () => pageHead("hello", "en"),
  component: HelloPage,
});
