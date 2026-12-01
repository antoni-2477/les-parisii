import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { canShip, shipSchema } from "./orders";

type Ctx = { supabase: { rpc: (fn: "has_role", a: { _user_id: string; _role: "admin" }) => PromiseLike<{ data: boolean | null }> }; userId: string };
async function assertAdmin(c: Ctx) {
  const { data } = await c.supabase.rpc("has_role", { _user_id: c.userId, _role: "admin" });
  if (!data) throw new Error("Accès réservé aux administrateurs");
}

export type AdminOrder = { id: string; created_at: string; environment: string; customer_email: string | null; customer_name: string | null; address: string[]; quantity: number; amount_total: number; currency: string; status: string; carrier: string | null; tracking_number: string | null; shipped_at: string | null; email_sent_at: string | null; hors_stock: boolean; order_number: number; series_start: number | null; series_end: number | null; shipping_method: string | null; shipping_amount: number };

export const listOrders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<{ isAdmin: boolean; orders: AdminOrder[] }> => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (!isAdmin) return { isAdmin: false, orders: [] };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin.from("commandes").select("*").order("created_at", { ascending: false }).limit(500);
    if (error) throw new Error("Lecture impossible");
    return { isAdmin: true, orders: data.map((r) => ({
      id: r.id, created_at: r.created_at, environment: r.environment, customer_email: r.customer_email, customer_name: r.customer_name,
      address: Array.isArray(r.shipping_address) ? r.shipping_address.filter((x): x is string => typeof x === "string") : [],
      quantity: r.quantity, amount_total: r.amount_total, currency: r.currency, status: r.status, carrier: r.carrier,
      tracking_number: r.tracking_number, shipped_at: r.shipped_at, email_sent_at: r.email_sent_at, hors_stock: r.hors_stock, order_number: r.order_number, series_start: r.series_start, series_end: r.series_end,
      shipping_method: r.shipping_method, shipping_amount: r.shipping_amount,
    })) };
  });

export const markShipped = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => shipSchema.parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: cur } = await supabaseAdmin.from("commandes").select("status").eq("id", data.orderId).maybeSingle();
    if (!cur || !canShip(cur.status)) throw new Error("Commande déjà expédiée ou introuvable");
    const { data: upd, error } = await supabaseAdmin.from("commandes")
      .update({ status: "expediee", carrier: data.carrier, tracking_number: data.trackingNumber, shipped_at: new Date().toISOString() })
      .eq("id", data.orderId).eq("status", "a_expedier").select("id").maybeSingle();
    if (error || !upd) throw new Error("Commande déjà expédiée ou introuvable");
    const { sendShipped } = await import("./orders.server");
    return { emailSent: await sendShipped(data.orderId) };
  });

export const resendShippedEmail = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ orderId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context);
    const { sendShipped } = await import("./orders.server");
    return { emailSent: await sendShipped(data.orderId) };
  });
