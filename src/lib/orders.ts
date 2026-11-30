import { z } from "zod";
import { capProduct } from "./product";

export const carriers = {
  colissimo: { label: "Colissimo", url: (n: string) => `https://www.laposte.fr/outils/suivre-vos-envois?code=${encodeURIComponent(n)}` },
  mondial_relay: { label: "Mondial Relay", url: (n: string) => `https://www.mondialrelay.fr/suivi-de-colis/?numeroExpedition=${encodeURIComponent(n)}` },
} as const;
export type Carrier = keyof typeof carriers;

export const shipSchema = z.object({
  orderId: z.string().uuid(),
  carrier: z.enum(["colissimo", "mondial_relay"]),
  trackingNumber: z.string().trim().toUpperCase().regex(/^[A-Z0-9]{4,40}$/, "Numéro de suivi invalide"),
});

export function trackingUrl(carrier: Carrier, number: string): string {
  return carriers[carrier].url(number);
}

/** Only an order still waiting to ship can be marked as shipped. */
export function canShip(status: string): boolean {
  return status === "a_expedier";
}

export type OrderEmailData = { customerName: string | null; quantity: number; amountTotal: number; currency: string; address: string[] };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);
const SITE = "https://hassle-free-ai-hub.lovable.app";
const LOGO = `${SITE}/__l5e/assets-v1/ec102108-5263-449e-9586-d39a2920902b/logo-parisii.png`;

function layout(title: string, tagline: string, o: OrderEmailData, extra: string): string {
  const total = (o.amountTotal / 100).toLocaleString("fr-FR", { style: "currency", currency: o.currency.toUpperCase() });
  const row = (k: string, v: string) => `<tr><td style="padding:6px 24px 6px 0;color:#6b6b6b;vertical-align:top">${k}</td><td style="padding:6px 0">${v}</td></tr>`;
  const addr = [o.customerName, ...o.address].filter((x): x is string => !!x).map(esc).join("<br>");
  return `<!doctype html><html lang="fr"><body style="margin:0;background:#ffffff;font-family:'Source Serif 4',Georgia,serif;color:#1a1a1a">
<div style="max-width:560px;margin:0 auto;background:#f6f1e7;padding:40px 32px">
<img src="${LOGO}" alt="Les Parisii" height="72" style="display:block;height:72px;margin-bottom:32px">
<h1 style="font-weight:400;font-size:32px;line-height:1.2;margin:0">${esc(title)}</h1>
<p style="font-style:italic;font-size:18px;margin:16px 0 32px">${esc(tagline)}</p>
<table style="width:100%;border-top:1px solid #d9d2c3;border-bottom:1px solid #d9d2c3;padding:16px 0;font-size:14px;border-collapse:collapse">
${row("Produit", esc(capProduct.name))}${row("Quantité", String(o.quantity))}${row("Total", esc(total))}${addr ? row("Livraison", addr) : ""}
</table>${extra}
<p style="font-size:13px;margin-top:32px">Expédition sous ${capProduct.dispatchMinHours}–${capProduct.dispatchMaxHours} h · Retours offerts sous ${capProduct.freeReturnDays} jours.</p>
<p style="font-family:'Barlow Condensed',Arial,sans-serif;text-transform:uppercase;letter-spacing:1px;font-size:12px;color:#6b6b6b;margin-top:32px">Les Parisii · lesparisii.fr</p>
</div></body></html>`;
}

export function confirmationEmail(o: OrderEmailData) {
  return { subject: "Merci pour votre commande", html: layout("Merci pour votre commande.", "Votre casquette sera bientôt à Paris… ou chez vous.", o, "") };
}

export function shippedEmail(o: OrderEmailData, carrier: Carrier, number: string) {
  const url = trackingUrl(carrier, number);
  const extra = `<p style="font-size:14px;margin-top:24px">${esc(carriers[carrier].label)} · n° ${esc(number)}</p>
<a href="${esc(url)}" style="display:inline-block;background:#1a1a1a;color:#ffffff;text-decoration:none;font-family:'Barlow Condensed',Arial,sans-serif;text-transform:uppercase;letter-spacing:1px;padding:14px 28px;margin-top:8px">Suivre mon colis</a>`;
  return { subject: "Ta casquette est partie", html: layout("Ta casquette est partie.", "Elle file vers toi. Encore un peu de patience.", o, extra) };
}
