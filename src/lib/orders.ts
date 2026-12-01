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

export type OrderEmailData = { customerName: string | null; quantity: number; amountTotal: number; currency: string; address: string[]; orderNumber?: number | null; shipping?: string | null; seriesStart?: number | null; seriesEnd?: number | null; seriesTotal?: number | null; lang?: "fr" | "en" };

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

/** Customer email copy, one entry per language. */
const EMAIL_TEXT = {
  fr: {
    hello: (n: string | null) => (n ? `Salut ${n}.` : "Salut."), order: "Commande", product: "Produit", productName: capProduct.name, paid: "Payé", method: "Mode de livraison", delivery: "Livraison",
    paidSubject: "C'est payé", paidIntro: "C'est payé.",
    serieOne: (n: string, total: number) => ` Ta casquette est la <strong>${n} / ${total}</strong> de la Série ${capProduct.series}.`,
    serieMany: (n: string, total: number) => ` Tes casquettes sont les <strong>${n} / ${total}</strong> de la Série ${capProduct.series}.`,
    label: (start: number, end: number, total: number) => seriesLabel(start, end, total),
    dispatch: `Elle part sous ${capProduct.dispatchMinHours} à ${capProduct.dispatchMaxHours} h. On t'écrit quand elle est en route.`,
    shippedSubject: "Ta casquette est partie", shippedIntro: "Ta casquette est partie. Elle file vers toi.", track: "Suivre le colis", no: "n°",
    returns: `Retours sous ${capProduct.returnDays} jours (frais à ta charge).`,
  },
  en: {
    hello: (n: string | null) => (n ? `Hi ${n}.` : "Hi."), order: "Order", product: "Product", productName: "The Les Parisii Cap", paid: "Paid", method: "Delivery method", delivery: "Delivery",
    paidSubject: "It's paid", paidIntro: "It's paid.",
    serieOne: (n: string, total: number) => ` Your cap is <strong>${n} / ${total}</strong> of Series ${capProduct.series}.`,
    serieMany: (n: string, total: number) => ` Your caps are <strong>${n} / ${total}</strong> of Series ${capProduct.series}.`,
    label: (start: number, end: number, total: number) => (start === end ? `Cap ${start} / ${total}` : `Caps ${start}–${end} / ${total}`),
    dispatch: `It ships within ${capProduct.dispatchMinHours} to ${capProduct.dispatchMaxHours} hours. We'll write when it's on its way.`,
    shippedSubject: "Your cap is on its way", shippedIntro: "Your cap has left. It's heading your way.", track: "Track the parcel", no: "no.",
    returns: `Returns within ${capProduct.returnDays} days (at your cost).`,
  },
} as const;

function layout(intro: string, o: OrderEmailData, closing: string, extra = ""): string {
  const lang = o.lang ?? "fr";
  const T = EMAIL_TEXT[lang];
  const total = (o.amountTotal / 100).toLocaleString(lang === "en" ? "en-GB" : "fr-FR", { style: "currency", currency: o.currency.toUpperCase() });
  const row = (k: string, v: string) => `<tr><td style="padding:6px 24px 6px 0;color:#777777;vertical-align:top">${k}</td><td style="padding:6px 0">${v}</td></tr>`;
  const addr = [o.customerName, ...o.address].filter((x): x is string => !!x).map(esc).join("<br>");
  const prenom = firstName(o.customerName);
  return `<!doctype html><html lang="${lang}"><body style="margin:0;background:#ffffff;font-family:Georgia,'Times New Roman',serif;color:#000000">
<div style="max-width:560px;margin:0 auto;padding:40px 32px">
<img src="${LOGO}" alt="Les Parisii" height="64" style="display:block;height:64px;margin-bottom:36px">
<p style="font-size:20px;margin:0 0 12px">${T.hello(prenom ? esc(prenom) : null)}</p>
<p style="font-size:16px;line-height:1.6;margin:0 0 28px">${intro}</p>
<table style="width:100%;border-top:1px solid #000000;border-bottom:1px solid #000000;padding:14px 0;font-size:14px;border-collapse:collapse">
${o.orderNumber ? row(T.order, formatOrderNumber(o.orderNumber)) : ""}${row(T.product, `${esc(T.productName)}${o.quantity > 1 ? ` × ${o.quantity}` : ""}`)}${row(T.paid, esc(total))}${o.shipping ? row(T.method, esc(o.shipping)) : ""}${addr ? row(T.delivery, addr) : ""}
</table>${extra}
<p style="font-size:15px;line-height:1.6;margin:28px 0 0">${closing}</p>
<p style="font-size:15px;margin:24px 0 0">— Les Parisii</p>
<p style="font-family:Arial,sans-serif;text-transform:uppercase;letter-spacing:1px;font-size:11px;color:#777777;margin-top:40px">lesparisii.fr</p>
</div></body></html>`;
}

export function confirmationEmail(o: OrderEmailData) {
  const T = EMAIL_TEXT[o.lang ?? "fr"];
  const serie = o.seriesStart && o.seriesEnd && o.seriesTotal
    ? (o.seriesStart === o.seriesEnd ? T.serieOne(String(o.seriesStart), o.seriesTotal) : T.serieMany(`${o.seriesStart}–${o.seriesEnd}`, o.seriesTotal))
    : "";
  return {
    subject: o.seriesStart && o.seriesEnd && o.seriesTotal ? `${T.paidSubject} · ${T.label(o.seriesStart, o.seriesEnd, o.seriesTotal)}` : T.paidSubject,
    html: layout(`${T.paidIntro}${serie}`, o, T.dispatch),
  };
}

export function shippedEmail(o: OrderEmailData, carrier: Carrier, number: string) {
  const T = EMAIL_TEXT[o.lang ?? "fr"];
  const url = trackingUrl(carrier, number);
  const extra = `<p style="font-size:14px;margin:24px 0 0">${esc(carriers[carrier].label)} · ${T.no} ${esc(number)}</p>
<a href="${esc(url)}" style="display:inline-block;background:#000000;color:#ffffff;text-decoration:none;font-family:Arial,sans-serif;text-transform:uppercase;letter-spacing:1px;font-size:13px;padding:14px 28px;margin-top:16px">${T.track}</a>`;
  return { subject: T.shippedSubject, html: layout(T.shippedIntro, o, T.returns, extra) };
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
