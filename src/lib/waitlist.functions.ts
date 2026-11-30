import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { waitlistEmailSchema, waitlistToCsv } from "./waitlist";

export const getStock = createServerFn({ method: "GET" }).handler(async () => {
  const { readStock } = await import("./waitlist.server");
  return { quantity: await readStock() };
});

export const joinWaitlist = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ email: waitlistEmailSchema, website: z.string().max(0).optional() }).parse(d))
  .handler(async ({ data }) => {
    const { addToWaitlist } = await import("./waitlist.server");
    await addToWaitlist(data.email, "formulaire");
    return { ok: true };
  });

export const unsubscribeWaitlist = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ token: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("liste_attente").delete().eq("unsubscribe_token", data.token);
    if (error) throw new Error("Désinscription impossible");
    return { ok: true };
  });

async function assertAdmin(supabase: { rpc: (fn: "has_role", args: { _user_id: string; _role: "admin" }) => PromiseLike<{ data: boolean | null }> }, userId: string) {
  const { data } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (!data) throw new Error("Accès réservé aux administrateurs");
}

export const getAdminOverview = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (!isAdmin) return { isAdmin: false as const };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { readStock } = await import("./waitlist.server");
    const { count, error } = await supabaseAdmin.from("liste_attente").select("id", { count: "exact", head: true });
    if (error) throw new Error("Lecture impossible");
    return { isAdmin: true as const, subscribers: count ?? 0, stock: await readStock() };
  });

export const exportWaitlistCsv = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const rows: { email: string; source: string; created_at: string }[] = [];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await supabaseAdmin.from("liste_attente").select("email, source, created_at").order("created_at").range(from, from + 999);
      if (error) throw new Error("Export impossible");
      rows.push(...data);
      if (data.length < 1000) break;
    }
    return { csv: waitlistToCsv(rows) };
  });

export const setStock = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ quantity: z.number().int().min(0).max(100000) }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { capProduct } = await import("./product");
    const { error } = await supabaseAdmin.from("stock").update({ quantity: data.quantity, updated_at: new Date().toISOString() }).eq("product_id", capProduct.productId);
    if (error) throw new Error("Mise à jour impossible");
    return { ok: true };
  });
