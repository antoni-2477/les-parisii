import { z } from "zod";
import { esc } from "./orders";
import { pagePath, SITE_URL, type Lang } from "@/i18n/routes";
import { publicSiteOrigin } from "./site-url";
import logoAsset from "@/assets/logo-parisii.png.asset.json";

export const waitlistEmailSchema = z.string().trim().toLowerCase().email().max(255);

export const waitlistSignupSchema = z.object({
  email: waitlistEmailSchema,
  website: z.string().max(0).optional(),
  source: z.enum(["formulaire", "newsletter"]).default("formulaire"),
  locale: z.enum(["fr", "en"]).optional(),
});

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** A paid checkout joins the waitlist only when the buyer ticked the box. */
export function waitlistEmailFromCheckout(session: { payment_status?: string | null; metadata?: Record<string, string> | null; customer_details?: { email?: string | null } | null }): string | null {
  if (session.payment_status === "unpaid") return null;
  if (session.metadata?.["notify"] !== "1") return null;
  const parsed = waitlistEmailSchema.safeParse(session.customer_details?.email ?? "");
  return parsed.success ? parsed.data : null;
}

export function remainingStock(current: number, sold: number): number {
  return Math.max(current - sold, 0);
}

export type WaitlistRow = { email: string; source: string; created_at: string };

function csvCell(v: string): string {
  const safe = /^[=+\-@]/.test(v) ? `'${v}` : v;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function waitlistToCsv(rows: WaitlistRow[]): string {
  const lines = [["email", "date_inscription", "provenance"].join(",")];
  for (const r of rows) lines.push([r.email, r.created_at, r.source].map(csvCell).join(","));
  return lines.join("\r\n") + "\r\n";
}

export function waitlistLinks(siteUrl: string | undefined, lang: Lang, confirmationToken: string, unsubscribeToken: string) {
  const origin = publicSiteOrigin(siteUrl);
  return {
    confirmationUrl: `${origin}${pagePath("waitlistConfirmation", lang)}?token=${encodeURIComponent(confirmationToken)}`,
    unsubscribeUrl: `${origin}${pagePath("unsubscribe", lang)}?token=${encodeURIComponent(unsubscribeToken)}`,
  };
}

/** Double opt-in email, using the same quiet visual style as order emails. */
export function waitlistConfirmationEmail(lang: Lang, confirmationUrl: string, unsubscribeUrl: string) {
  const en = lang === "en";
  const text = en ? {
    subject: "Confirm your subscription",
    hello: "Hello,",
    intro: "Confirm your subscription to hear about the next Les Parisii series.",
    button: "Confirm my subscription",
    ignore: "If you did not request this, you can ignore this email.",
    unsubscribe: "Unsubscribe",
  } : {
    subject: "Confirme ton inscription",
    hello: "Bonjour,",
    intro: "Confirme ton inscription pour être prévenu des prochaines séries Les Parisii.",
    button: "Confirmer mon inscription",
    ignore: "Si tu n’es pas à l’origine de cette demande, tu peux ignorer cet email.",
    unsubscribe: "Se désinscrire",
  };
  const logo = `${SITE_URL}${logoAsset.url}`;
  const html = `<!doctype html><html lang="${lang}"><body style="margin:0;background:#ffffff;font-family:Georgia,'Times New Roman',serif;color:#000000">
<div style="max-width:560px;margin:0 auto;padding:40px 32px">
<img src="${esc(logo)}" alt="Les Parisii" height="64" style="display:block;height:64px;margin-bottom:36px">
<p style="font-size:20px;margin:0 0 12px">${text.hello}</p>
<p style="font-size:16px;line-height:1.6;margin:0 0 28px">${text.intro}</p>
<a href="${esc(confirmationUrl)}" style="display:inline-block;background:#000000;color:#ffffff;text-decoration:none;font-family:Arial,sans-serif;text-transform:uppercase;letter-spacing:1px;font-size:13px;padding:14px 28px">${text.button}</a>
<p style="font-size:15px;line-height:1.6;margin:28px 0 0">${text.ignore}</p>
<p style="font-size:15px;margin:24px 0 0">— Les Parisii</p>
<p style="font-family:Arial,sans-serif;font-size:11px;color:#777777;margin-top:40px"><a href="${esc(unsubscribeUrl)}" style="color:#777777">${text.unsubscribe}</a></p>
</div></body></html>`;
  return { subject: text.subject, html };
}
