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

export type OrderEmailData = { customerName: string | null; quantity: number; amountTotal: number; currency: string; address: string[]; orderNumber?: number | null; shipping?: string | null; seriesStart?: number | null; seriesEnd?: number | null; seriesTotal?: number | null };

export const statusLabel = (status: string) => (status === "expediee" ? "Expédiée" : "Payée");
export const formatOrderNumber = (n: number) => `LP-${String(n).padStart(4, "0")}`;
export const firstName = (name: string | null | undefined) => name?.trim().split(/\s+/)[0] || null;
/** "Casquette 37 / 100" or "Casquettes 37–39 / 100". */
export function seriesLabel(start: number, end: number, total: number): string {
  return start === end ? `Casquette ${start} / ${total}` : `Casquettes ${start}–${end} / ${total}`;
}

export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c);
const SITE = "https://hassle-free-ai-hub.lovable.app";
const LOGO = `${SITE}/__l5e/assets-v1/ec102108-5263-449e-9586-d39a2920902b/logo-parisii.png`;

function layout(intro: string, o: OrderEmailData, closing: string, extra = ""): string {
  const total = (o.amountTotal / 100).toLocaleString("fr-FR", { style: "currency", currency: o.currency.toUpperCase() });
  const row = (k: string, v: string) => `<tr><td style="padding:6px 24px 6px 0;color:#777777;vertical-align:top">${k}</td><td style="padding:6px 0">${v}</td></tr>`;
  const addr = [o.customerName, ...o.address].filter((x): x is string => !!x).map(esc).join("<br>");
  const prenom = firstName(o.customerName);
  return `<!doctype html><html lang="fr"><body style="margin:0;background:#ffffff;font-family:Georgia,'Times New Roman',serif;color:#000000">
<div style="max-width:560px;margin:0 auto;padding:40px 32px">
<img src="${LOGO}" alt="Les Parisii" height="64" style="display:block;height:64px;margin-bottom:36px">
<p style="font-size:20px;margin:0 0 12px">${prenom ? `Salut ${esc(prenom)}.` : "Salut."}</p>
<p style="font-size:16px;line-height:1.6;margin:0 0 28px">${intro}</p>
<table style="width:100%;border-top:1px solid #000000;border-bottom:1px solid #000000;padding:14px 0;font-size:14px;border-collapse:collapse">
${o.orderNumber ? row("Commande", formatOrderNumber(o.orderNumber)) : ""}${row("Produit", `${esc(capProduct.name)}${o.quantity > 1 ? ` × ${o.quantity}` : ""}`)}${row("Payé", esc(total))}${o.shipping ? row("Mode de livraison", esc(o.shipping)) : ""}${addr ? row("Livraison", addr) : ""}
</table>${extra}
<p style="font-size:15px;line-height:1.6;margin:28px 0 0">${closing}</p>
<p style="font-size:15px;margin:24px 0 0">— Les Parisii</p>
<p style="font-family:Arial,sans-serif;text-transform:uppercase;letter-spacing:1px;font-size:11px;color:#777777;margin-top:40px">lesparisii.fr</p>
</div></body></html>`;
}

export function confirmationEmail(o: OrderEmailData) {
  const serie = o.seriesStart && o.seriesEnd && o.seriesTotal
    ? ` ${o.seriesStart === o.seriesEnd ? "Ta casquette est la" : "Tes casquettes sont les"} <strong>${o.seriesStart === o.seriesEnd ? o.seriesStart : `${o.seriesStart}–${o.seriesEnd}`} / ${o.seriesTotal}</strong> de la Série ${capProduct.series}.`
    : "";
  return {
    subject: o.seriesStart && o.seriesEnd && o.seriesTotal ? `C'est payé · ${seriesLabel(o.seriesStart, o.seriesEnd, o.seriesTotal)}` : "C'est payé",
    html: layout(`C'est payé.${serie}`, o, `Elle part sous ${capProduct.dispatchMinHours} à ${capProduct.dispatchMaxHours} h. On t'écrit quand elle est en route.`),
  };
}

export function shippedEmail(o: OrderEmailData, carrier: Carrier, number: string) {
  const url = trackingUrl(carrier, number);
  const extra = `<p style="font-size:14px;margin:24px 0 0">${esc(carriers[carrier].label)} · n° ${esc(number)}</p>
<a href="${esc(url)}" style="display:inline-block;background:#000000;color:#ffffff;text-decoration:none;font-family:Arial,sans-serif;text-transform:uppercase;letter-spacing:1px;font-size:13px;padding:14px 28px;margin-top:16px">Suivre le colis</a>`;
  return { subject: "Ta casquette est partie", html: layout("Ta casquette est partie. Elle file vers toi.", o, `Retours sous ${capProduct.returnDays} jours (frais à ta charge).`, extra) };
}

function ownerEmail(subject: string, text: string) {
  return { subject, html: `<!doctype html><html lang="fr"><body style="margin:0;background:#ffffff;color:#000000;font-family:Georgia,serif"><div style="max-width:560px;margin:auto;padding:32px"><img src="${LOGO}" alt="Les Parisii" height="64"><p>${esc(text)}</p></div></body></html>` };
}

export function saleAlertEmail(o: { customerName: string | null; city: string | null; seriesStart: number | null; seriesEnd: number | null; total: number; remaining: number }) {
  const series = o.seriesStart !== null && o.seriesEnd !== null ? seriesLabel(o.seriesStart, o.seriesEnd, o.total) : "Commande hors stock";
  return ownerEmail(`Vente · ${series}`, `${firstName(o.customerName) ?? "Client"} · ${o.city?.trim() || "Ville non renseignée"} · ${series} · Reste ${o.remaining}.`);
}

export const lowStockEmail = (remaining: number) => ownerEmail(`Plus que ${remaining} casquettes en stock`, `Série ${capProduct.series} · Reste ${remaining}.`);
export const soldOutEmail = () => ownerEmail(`Série ${capProduct.series} épuisée`, "Stock restant : 0.");
