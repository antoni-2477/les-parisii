import { createFileRoute } from "@tanstack/react-router";
import { UnsubscribePage } from "@/components/pages/UnsubscribePage";
import { authHead } from "@/lib/auth";
import { i18nByLang } from "@/i18n";

const t = i18nByLang.fr.t;
export const Route = createFileRoute("/desinscription")({ staticData: { sitemap: false },
  validateSearch: (s: Record<string, unknown>): { token?: string } => (typeof s["token"] === "string" ? { token: s["token"] } : {}),
  head: () => authHead(t("meta.unsubscribe.title"), t("meta.unsubscribe.description")),
  component: UnsubscribePage,
});
