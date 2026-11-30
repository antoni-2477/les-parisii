import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { capProduct, OWNER_EMAIL } from "./product";
import { saleAlertEmail, lowStockEmail, soldOutEmail } from "./orders";
import { sendEmail } from "./email.server";
import { readStock } from "./waitlist.server";

type Sale = { id: string; customer_name: string | null; series_start: number | null; series_end: number | null };

/** Called only by the verified payment webhook, for a newly recorded sale. */
export async function notifyOwnerOfSale(order: Sale, city: string | null): Promise<void> {
  const stock = await readStock();
  const sale = saleAlertEmail({ customerName: order.customer_name, city, seriesStart: order.series_start, seriesEnd: order.series_end, total: stock.initial, remaining: stock.remaining });
  try {
    await sendEmail(OWNER_EMAIL, sale.subject, sale.html, `owner-sale-${order.id}`);
  } catch (error) {
    console.error("Owner sale email failed", order.id, error);
  }

  // Row locking inside the RPC makes these claims unique across concurrent sales.
  const { data: alerts, error } = await supabaseAdmin.rpc("claim_stock_alerts", { _product: capProduct.productId });
  if (error) throw new Error(error.message);
  for (const alert of alerts ?? []) {
    const email = alert.alert_kind === "empty" ? soldOutEmail() : lowStockEmail(alert.remaining);
    try {
      await sendEmail(OWNER_EMAIL, email.subject, email.html, `stock-${capProduct.productId}-${alert.alert_kind}-${alert.alert_key}`);
    } catch (error) {
      console.error("Owner stock email failed", alert.alert_kind, error);
    }
  }
}