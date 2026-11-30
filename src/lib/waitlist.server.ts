import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { normalizeEmail } from "./waitlist";
import { capProduct } from "./product";

export async function addToWaitlist(email: string, source: "achat" | "formulaire"): Promise<void> {
  const { error } = await supabaseAdmin.from("liste_attente").insert({ email: normalizeEmail(email), source });
  if (error && error.code !== "23505") throw new Error(error.message);
}

export type { StockInfo } from "./stock";
import type { StockInfo } from "./stock";

export async function readStock(): Promise<StockInfo> {
  const { data, error } = await supabaseAdmin.from("stock").select("quantity, initial_quantity, sold").eq("product_id", capProduct.productId).maybeSingle();
  if (error) throw new Error(error.message);
  return { initial: data?.initial_quantity ?? 0, sold: data?.sold ?? 0, remaining: data?.quantity ?? 0 };
}

/** Atomically sells qty caps; returns false when not enough stock remains. */
export async function sellStock(qty: number): Promise<boolean> {
  const { data, error } = await supabaseAdmin.rpc("sell_stock", { _product: capProduct.productId, _qty: qty });
  if (error) throw new Error(error.message);
  return data !== null;
}

export async function setInitialStock(initial: number): Promise<void> {
  const { sold } = await readStock();
  const { error } = await supabaseAdmin.from("stock").update({ initial_quantity: initial, quantity: Math.max(initial - sold, 0), updated_at: new Date().toISOString() }).eq("product_id", capProduct.productId);
  if (error) throw new Error(error.message);
}
