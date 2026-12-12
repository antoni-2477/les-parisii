import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { normalizeEmail, waitlistConfirmationEmail, waitlistLinks } from "./waitlist";
import { capProduct } from "./product";
import type { Lang } from "@/i18n/routes";
import { sendEmail } from "./email.server";

export type WaitlistJoin = {
  id: string;
  email: string;
  confirmationToken: string;
  unsubscribeToken: string;
  sendConfirmation: boolean;
  confirmed: boolean;
};

/** The database atomically deduplicates signups and claims one confirmation email. */
export async function addToWaitlist(email: string, source: "achat" | "formulaire" | "newsletter", lang: Lang = "fr"): Promise<WaitlistJoin> {
  const { data, error } = await supabaseAdmin.rpc("join_waitlist", {
    _email: normalizeEmail(email),
    _source: source,
    _lang: lang,
  });
  const row = data?.[0];
  if (error || !row) throw new Error(error?.message ?? "Inscription impossible");
  return {
    id: row.subscriber_id,
    email: row.subscriber_email,
    confirmationToken: row.confirm_token,
    unsubscribeToken: row.unsub_token,
    sendConfirmation: row.send_confirmation,
    confirmed: row.confirmed,
  };
}

export async function sendWaitlistConfirmation(join: WaitlistJoin, lang: Lang): Promise<void> {
  const links = waitlistLinks(process.env["VITE_SITE_URL"], lang, join.confirmationToken, join.unsubscribeToken);
  const mail = waitlistConfirmationEmail(lang, links.confirmationUrl, links.unsubscribeUrl);
  await sendEmail(join.email, mail.subject, mail.html, `waitlist-confirmation-${join.id}`);
}

/** A failed send may be retried; the same Resend idempotency key prevents duplicates. */
export async function releaseWaitlistConfirmationClaim(id: string): Promise<void> {
  const { error } = await supabaseAdmin
    .from("liste_attente")
    .update({ confirmation_sent_at: null })
    .eq("id", id)
    .is("confirmed_at", null);
  if (error) console.error("Waitlist confirmation claim release failed", error);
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
