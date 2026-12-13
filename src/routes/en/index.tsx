import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "@/components/pages/HomePage";
import { pageHead } from "@/i18n";

export const Route = createFileRoute("/en/")({ staticData: { sitemap: true },
  head: () => pageHead("home", "en", { image: true }),
  component: HomePage,
});
