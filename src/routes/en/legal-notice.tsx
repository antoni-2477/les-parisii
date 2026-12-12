import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/pages/LegalPage";
import { pageHead } from "@/i18n";
export const Route = createFileRoute("/en/legal-notice")({
  staticData: { sitemap: true },
  head: () => pageHead("legal", "en"),
  component: Page,
});
function Page() { return <LegalPage kind="legal" />; }
