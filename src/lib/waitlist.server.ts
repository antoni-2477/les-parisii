import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { normalizeEmail } from "./waitlist";
import { capProduct } from "./product";

export async function addToWaitlist(email: string, source: "achat" | "formulaire"): Promise<void> {
  const { error } = await supabaseAdmin.from("liste_attente").insert({ email: normalizeEmail(email), source });
  if (error && error.code !== "23505") throw new Error(error.message);
}

export async function readStock(): Promise<number> {
  const { data, error } = await supabaseAdmin.from("stock").select("quantity").eq("product_id", capProduct.productId).maybeSingle();
  if (error) throw new Error(error.message);
  return data?.quantity ?? 0;
}

export async function decrementStock(qty: number): Promise<void> {
  const { error } = await supabaseAdmin.rpc("decrement_stock", { _product: capProduct.productId, _qty: qty });
  if (error) throw new Error(error.message);
}
