import { createFileRoute } from "@tanstack/react-router";
import { WaitlistConfirmationPage } from "@/components/pages/WaitlistConfirmationPage";
import { authHead } from "@/lib/auth";
import { i18nByLang } from "@/i18n";

const t = i18nByLang.fr.t;
export const Route = createFileRoute("/confirmation-inscription")({ staticData: { sitemap: false },
  validateSearch: (s: Record<string, unknown>): { token?: string } => (typeof s["token"] === "string" ? { token: s["token"] } : {}),
  head: () => authHead(t("meta.waitlistConfirmation.title"), t("meta.waitlistConfirmation.description")),
  component: WaitlistConfirmationPage,
});
