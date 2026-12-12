import { pagePath, type Lang } from "@/i18n/routes";
import { publicSiteOrigin } from "./site-url";

/** Client-supplied return URLs are deliberately not part of checkout input. */
export function checkoutReturnUrl(siteUrl: string | undefined, lang: Lang): string {
  return `${publicSiteOrigin(siteUrl)}${pagePath("confirmation", lang)}?session_id={CHECKOUT_SESSION_ID}`;
}

export function genericPaymentError(lang: "fr" | "en"): string {
  return lang === "en" ? "Payment could not start. Please try again in a moment." : "Le paiement n'a pas pu démarrer. Réessaie dans un instant.";
}

export const ORDER_SUMMARY_MAX_AGE_SECONDS = 24 * 60 * 60;

export function orderSummaryExpiredMessage(lang: "fr" | "en"): string {
  return lang === "en" ? "This confirmation is no longer available; you received the details by email." : "Cette confirmation n'est plus disponible, tu as reçu le détail par email.";
}

export function isOrderSummaryExpired(createdSeconds: number, nowMs: number = Date.now()): boolean {
  return nowMs / 1000 - createdSeconds > ORDER_SUMMARY_MAX_AGE_SECONDS;
}

export type OrderSummary = {
  paid: boolean;
  quantity: number;
  total: number;
  currency: string;
  firstName: string | null;
  postalCode: string | null;
  city: string | null;
};

type SessionLike = {
  payment_status: string;
  amount_total: number | null;
  currency: string | null;
  line_items?: { data: { quantity: number | null }[] } | null;
  collected_information?: { shipping_details?: { name?: string | null; address?: { postal_code?: string | null; city?: string | null } | null } | null } | null;
};

/** Only the minimum needed to reassure the buyer: no full name, street or email. */
export function toOrderSummary(s: SessionLike): OrderSummary {
  const ship = s.collected_information?.shipping_details;
  return {
    paid: s.payment_status !== "unpaid",
    quantity: s.line_items?.data[0]?.quantity ?? 1,
    total: (s.amount_total ?? 0) / 100,
    currency: s.currency ?? "eur",
    firstName: ship?.name?.trim().split(/\s+/)[0] || null,
    postalCode: ship?.address?.postal_code ?? null,
    city: ship?.address?.city ?? null,
  };
}
