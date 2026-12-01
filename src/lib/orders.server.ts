import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { StripeEnv } from "./stripe.server";
import { sendEmail } from "./email.server";
import { shippingSummary } from "./shipping";
import { confirmationEmail, shippedEmail, type Carrier, type OrderEmailData } from "./orders";

type Row = { id: string; customer_email: string | null; customer_name: string | null; shipping_address: unknown; quantity: number; amount_total: number; currency: string; carrier: string | null; tracking_number: string | null; order_number: number; series_start: number | null; series_end: number | null; shipping_method?: string | null; shipping_amount?: number; langue?: string };

const langOf = (r: Row): "fr" | "en" => (r.langue === "en" ? "en" : "fr");
const emailData = (r: Row, total: number | null = null): OrderEmailData => ({
  customerName: r.customer_name, quantity: r.quantity, amountTotal: r.amount_total, currency: r.currency,
  address: Array.isArray(r.shipping_address) ? r.shipping_address.filter((x): x is string => typeof x === "string") : [],
  orderNumber: r.order_number, shipping: shippingSummary(r.shipping_method, r.shipping_amount ?? 0, langOf(r)), seriesStart: r.series_start, seriesEnd: r.series_end, seriesTotal: total, lang: langOf(r),
});

/** Inserts the order once; returns the new row, or null when it was already recorded. */
export async function recordOrder(s: { id: string; amount_total?: number | null; currency?: string | null; customer_details?: { email?: string | null; name?: string | null } | null; collected_information?: { shipping_details?: { name?: string | null; address?: { line1?: string | null; line2?: string | null; postal_code?: string | null; city?: string | null } | null } | null } | null }, env: StripeEnv, quantity: number, shipping: { method: string | null; amount: number } = { method: null, amount: 0 }, lang: "fr" | "en" = "fr"): Promise<Row | null> {
  const ship = s.collected_information?.shipping_details;
  const a = ship?.address;
  const address = a ? [a.line1, a.line2, [a.postal_code, a.city].filter(Boolean).join(" ")].filter((x): x is string => !!x) : [];
  const { data, error } = await supabaseAdmin.from("commandes").upsert({
    stripe_session_id: s.id, environment: env,
    customer_email: s.customer_details?.email ?? null, customer_name: ship?.name ?? s.customer_details?.name ?? null,
    shipping_address: address, quantity, amount_total: s.amount_total ?? 0, currency: s.currency ?? "eur",
    shipping_method: shipping.method, shipping_amount: shipping.amount, langue: lang,
  }, { onConflict: "stripe_session_id", ignoreDuplicates: true }).select().maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

/** Sells qty caps atomically and stores their series numbers on the order; flags hors_stock when none remain. */
export async function sellForOrder(r: Row, productId: string): Promise<Row> {
  const { data, error } = await supabaseAdmin.rpc("sell_stock_numbered", { _product: productId, _qty: r.quantity });
  if (error) throw new Error(error.message);
  const sold = data?.[0];
  const patch = sold ? { series_start: sold.first_no, series_end: sold.last_no } : { hors_stock: true };
  if (!sold) console.error("Stock insuffisant pour la commande", r.id);
  const { error: e2 } = await supabaseAdmin.from("commandes").update(patch).eq("id", r.id);
  if (e2) throw new Error(e2.message);
  return { ...r, series_start: sold?.first_no ?? null, series_end: sold?.last_no ?? null };
}

async function seriesTotal(): Promise<number | null> {
  const { data } = await supabaseAdmin.from("stock").select("initial_quantity").limit(1).maybeSingle();
  return data?.initial_quantity ?? null;
}

export async function sendConfirmation(r: Row): Promise<void> {
  if (!r.customer_email) return;
  const { subject, html } = confirmationEmail(emailData(r, await seriesTotal()));
  await sendEmail(r.customer_email, subject, html, `commande-confirmee-${r.id}`);
  await supabaseAdmin.from("commandes").update({ confirmation_sent_at: new Date().toISOString() }).eq("id", r.id);
}

export async function sendShipped(orderId: string): Promise<boolean> {
  const { data: r } = await supabaseAdmin.from("commandes").select("*").eq("id", orderId).maybeSingle();
  if (!r || !r.customer_email || !r.carrier || !r.tracking_number) return false;
  const { subject, html } = shippedEmail(emailData(r, await seriesTotal()), r.carrier as Carrier, r.tracking_number);
  try {
    await sendEmail(r.customer_email, subject, html, `colis-expedie-${r.id}-${r.tracking_number}`);
  } catch (e) {
    console.error("Shipped email failed", orderId, e);
    return false;
  }
  await supabaseAdmin.from("commandes").update({ email_sent_at: new Date().toISOString() }).eq("id", r.id);
  return true;
}
