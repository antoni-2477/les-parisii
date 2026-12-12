import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { waitlistEmailSchema, waitlistToCsv } from "./waitlist";
import { assertAdmin, isAdmin } from "./admin.server";
import { temporaryFailureMessage } from "./rate-limit";

export const getStock = createServerFn({ method: "GET" }).handler(async () => {
  const { readStock } = await import("./waitlist.server");
  return await readStock();
});

export const joinWaitlist = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({
    email: waitlistEmailSchema,
    website: z.string().max(0).optional(),
    source: z.enum(["formulaire", "newsletter"]).default("formulaire"),
    locale: z.enum(["fr", "en"]).optional(),
  }).parse(d))
  .handler(async ({ data }) => {
    const lang = data.locale ?? "fr";
    const { assertWithinRateLimit } = await import("./rate-limit.server");
    await assertWithinRateLimit("waitlist", lang);
    const { addToWaitlist, releaseWaitlistConfirmationClaim, sendWaitlistConfirmation } = await import("./waitlist.server");
    const join = await addToWaitlist(data.email, data.source, lang);
    if (join.sendConfirmation) {
      try {
        await sendWaitlistConfirmation(join, lang);
      } catch (error) {
        console.error("Waitlist confirmation email failed", error);
        await releaseWaitlistConfirmationClaim(join.id);
        throw new Error(temporaryFailureMessage(lang));
      }
    }
    return { ok: true, status: join.confirmed ? "confirmed" as const : "pending" as const };
  });

export const confirmWaitlist = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ token: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin
      .from("liste_attente")
      .select("id, confirmed_at")
      .eq("confirmation_token", data.token)
      .maybeSingle();
    if (error) throw new Error("Confirmation impossible");
    if (!row) return { confirmed: false };
    if (!row.confirmed_at) {
      const { error: updateError } = await supabaseAdmin
        .from("liste_attente")
        .update({ confirmed_at: new Date().toISOString() })
        .eq("id", row.id)
        .is("confirmed_at", null);
      if (updateError) throw new Error("Confirmation impossible");
    }
    return { confirmed: true };
  });

export const unsubscribeWaitlist = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ token: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("liste_attente").delete().eq("unsubscribe_token", data.token);
    if (error) throw new Error("Désinscription impossible");
    return { ok: true };
  });

export const getAdminOverview = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    if (!(await isAdmin(context.supabase, context.userId))) return { isAdmin: false as const };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { readStock } = await import("./waitlist.server");
    const { count, error } = await supabaseAdmin
      .from("liste_attente")
      .select("id", { count: "exact", head: true })
      .not("confirmed_at", "is", null);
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
      const { data, error } = await supabaseAdmin
        .from("liste_attente")
        .select("email, source, created_at")
        .not("confirmed_at", "is", null)
        .order("created_at")
        .range(from, from + 999);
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
    const { setInitialStock } = await import("./waitlist.server");
    await setInitialStock(data.quantity);
    return { ok: true };
  });
