import type { Carrier } from "./orders";

/**
 * Tarifs de livraison — modifie ici les prix (en centimes) et délais.
 * Utilisé par le paiement, la page Livraison, l'administration et les emails.
 */
export const shippingOptions = [
  { id: "mondial_relay", label: "Point relais Mondial Relay", amountCents: 0, minDays: 3, maxDays: 5, carrier: "mondial_relay" },
  { id: "colissimo", label: "À domicile avec Colissimo", amountCents: 490, minDays: 2, maxDays: 2, carrier: "colissimo" },
] as const satisfies readonly { id: string; label: string; amountCents: number; minDays: number; maxDays: number; carrier: Carrier }[];

export type ShippingId = (typeof shippingOptions)[number]["id"];
export type ShippingOption = (typeof shippingOptions)[number];

export function findShipping(id: string | null | undefined): ShippingOption | undefined {
  return shippingOptions.find((o) => o.id === id);
}

export const formatShippingPrice = (cents: number) =>
  cents === 0 ? "offert" : (cents / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR" });

export const formatDelay = (o: { minDays: number; maxDays: number }) =>
  o.minDays === o.maxDays ? `${o.minDays} jours ouvrés` : `${o.minDays} à ${o.maxDays} jours ouvrés`;

/** "Point relais Mondial Relay · offert" for emails and admin. */
export function shippingSummary(id: string | null | undefined, paidCents: number): string | null {
  const o = findShipping(id);
  return o ? `${o.label} · ${formatShippingPrice(paidCents)}` : null;
}

/** Carrier to preselect when the owner enters a tracking number. */
export function carrierForShipping(id: string | null | undefined): Carrier {
  return findShipping(id)?.carrier ?? "colissimo";
}

/** Stripe Checkout shipping_options built from the config above. */
export function stripeShippingOptions() {
  return shippingOptions.map((o) => ({
    shipping_rate_data: {
      type: "fixed_amount" as const,
      display_name: o.label,
      fixed_amount: { amount: o.amountCents, currency: "eur" },
      tax_behavior: "inclusive" as const,
      metadata: { shipping_id: o.id },
      delivery_estimate: {
        minimum: { unit: "business_day" as const, value: o.minDays },
        maximum: { unit: "business_day" as const, value: o.maxDays },
      },
    },
  }));
}
