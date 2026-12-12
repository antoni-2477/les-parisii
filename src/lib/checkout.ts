import { pagePath, type Lang } from "@/i18n/routes";
import { publicSiteOrigin } from "./site-url";

/** Client-supplied return URLs are deliberately not part of checkout input. */
export function checkoutReturnUrl(siteUrl: string | undefined, lang: Lang): string {
  return `${publicSiteOrigin(siteUrl)}${pagePath("confirmation", lang)}?session_id={CHECKOUT_SESSION_ID}`;
}
