import { createFileRoute } from "@tanstack/react-router";
import { ConfirmationPage } from "@/components/pages/ConfirmationPage";
import { i18nByLang } from "@/i18n";

const t = i18nByLang.en.t;
export const Route = createFileRoute("/en/order/confirmation")({ staticData: { sitemap: false },
  validateSearch: (s: Record<string, unknown>): { session_id?: string } => (typeof s["session_id"] === "string" ? { session_id: s["session_id"] } : {}),
  head: () => ({ meta: [
    { title: t("meta.confirmation.title") },
    { name: "description", content: t("meta.confirmation.description") },
    { property: "og:title", content: t("meta.confirmation.title") },
    { property: "og:description", content: t("meta.confirmation.description") },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  ssr: false,
  component: ConfirmationPage,
});
