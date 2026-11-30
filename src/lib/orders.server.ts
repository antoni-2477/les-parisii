import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { StripeEnv } from "./stripe.server";
import { sendEmail } from "./email.server";
import { confirmationEmail, shippedEmail, type Carrier, type OrderEmailData } from "./orders";

type Row = { id: string; customer_email: string | null; customer_name: string | null; shipping_address: unknown; quantity: number; amount_total: number; currency: string; carrier: string | null; tracking_number: string | null };

const emailData = (r: Row): OrderEmailData => ({
  customerName: r.customer_name, quantity: r.quantity, amountTotal: r.amount_total, currency: r.currency,
  address: Array.isArray(r.shipping_address) ? r.shipping_address.filter((x): x is string => typeof x === "string") : [],
});

/** Inserts the order once; returns the new row, or null when it was already recorded. */
export async function recordOrder(s: { id: string; amount_total?: number | null; currency?: string | null; customer_details?: { email?: string | null; name?: string | null } | null; collected_information?: { shipping_details?: { name?: string | null; address?: { line1?: string | null; line2?: string | null; postal_code?: string | null; city?: string | null } | null } | null } | null }, env: StripeEnv, quantity: number): Promise<Row | null> {
  const ship = s.collected_information?.shipping_details;
  const a = ship?.address;
  const address = a ? [a.line1, a.line2, [a.postal_code, a.city].filter(Boolean).join(" ")].filter((x): x is string => !!x) : [];
  const { data, error } = await supabaseAdmin.from("commandes").upsert({
    stripe_session_id: s.id, environment: env,
    customer_email: s.customer_details?.email ?? null, customer_name: ship?.name ?? s.customer_details?.name ?? null,
    shipping_address: address, quantity, amount_total: s.amount_total ?? 0, currency: s.currency ?? "eur",
  }, { onConflict: "stripe_session_id", ignoreDuplicates: true }).select().maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

export async function markOutOfStock(id: string): Promise<void> {
  const { error } = await supabaseAdmin.from("commandes").update({ hors_stock: true }).eq("id", id);
  if (error) throw new Error(error.message);
}

export async function sendConfirmation(r: Row): Promise<void> {
  if (!r.customer_email) return;
  const { subject, html } = confirmationEmail(emailData(r));
  await sendEmail(r.customer_email, subject, html, `commande-confirmee-${r.id}`);
  await supabaseAdmin.from("commandes").update({ confirmation_sent_at: new Date().toISOString() }).eq("id", r.id);
}

export async function sendShipped(orderId: string): Promise<boolean> {
  const { data: r } = await supabaseAdmin.from("commandes").select("*").eq("id", orderId).maybeSingle();
  if (!r || !r.customer_email || !r.carrier || !r.tracking_number) return false;
  const { subject, html } = shippedEmail(emailData(r), r.carrier as Carrier, r.tracking_number);
  try {
    await sendEmail(r.customer_email, subject, html, `colis-expedie-${r.id}-${r.tracking_number}`);
  } catch (e) {
    console.error("Shipped email failed", orderId, e);
    return false;
  }
  await supabaseAdmin.from("commandes").update({ email_sent_at: new Date().toISOString() }).eq("id", r.id);
  return true;
}
