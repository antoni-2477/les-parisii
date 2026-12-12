import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/pages/LegalPage";
import { pageHead } from "@/i18n";
export const Route = createFileRoute("/mentions-legales")({
  staticData: { sitemap: true },
  head: () => pageHead("legal", "fr"),
  component: Page,
});
function Page() { return <LegalPage kind="legal" />; }
