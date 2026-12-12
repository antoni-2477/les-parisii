import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/pages/LegalPage";
import { pageHead } from "@/i18n";
export const Route = createFileRoute("/en/privacy")({
  staticData: { sitemap: true },
  head: () => pageHead("privacy", "en"),
  component: Page,
});
function Page() { return <LegalPage kind="privacy" />; }
