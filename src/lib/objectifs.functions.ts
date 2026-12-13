import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertAdmin, isAdmin } from "./admin.server";
import { followersSchema, purchaseTestSchema, settingsSchema, weeklySchema, type ObjOrder } from "./objectifs";

export type ObjectifsData = {
  isAdmin: boolean;
  settings: { date_lancement: string; date_cible: string };
  orders: (ObjOrder & { id: string; order_number: number; customer_name: string | null })[];
  weekly: { id: string; semaine: string; visites: number; abonnes_instagram: number; part_instagram: number; retours_mois: number }[];
  followers: { id: string; abonnes: number; releve_le: string }[];
  tests: { id: string; prenom: string; date_test: string; reussi: boolean; duree_secondes: number; appareil: string; remarque: string }[];
  waitlistConfirmed: number;
  unansweredMessages: number;
};

const admin = async () => (await import("@/integrations/supabase/client.server")).supabaseAdmin;
const empty: ObjectifsData = { isAdmin: false, settings: { date_lancement: "2026-12-31", date_cible: "2027-03-31" }, orders: [], weekly: [], followers: [], tests: [], waitlistConfirmed: 0, unansweredMessages: 0 };

export const getObjectifs = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<ObjectifsData> => {
    if (!(await isAdmin(context.supabase, context.userId))) return empty;
    const db = await admin();
    const [s, o, w, t, wl, m, f] = await Promise.all([
      db.from("objectifs_reglages").select("date_lancement,date_cible").maybeSingle(),
      db.from("commandes").select("id,order_number,customer_name,created_at,shipped_at,environment,quantity,amount_total,shipping_amount,status,hors_stock").order("created_at").limit(1000),
      db.from("indicateurs_hebdo").select("id,semaine,visites,abonnes_instagram,part_instagram,retours_mois").order("semaine", { ascending: false }).limit(200),
      db.from("tests_achat").select("id,prenom,date_test,reussi,duree_secondes,appareil,remarque").order("date_test", { ascending: false }).limit(500),
      db.from("liste_attente").select("id", { count: "exact", head: true }).not("confirmed_at", "is", null),
      db.from("messages_contact").select("id", { count: "exact", head: true }).is("replied_at", null),
      db.from("abonnes_instagram").select("id,abonnes,releve_le").order("releve_le", { ascending: false }).limit(50),
    ]);
    if (o.error || w.error || t.error || f.error) { console.error("Objectifs read failed", o.error ?? w.error ?? t.error ?? f.error); throw new Error("Lecture impossible"); }
    return {
      isAdmin: true,
      settings: s.data ?? empty.settings,
      orders: o.data,
      weekly: w.data.map((r) => ({ ...r, part_instagram: Number(r.part_instagram) })),
      followers: f.data,
      tests: t.data,
      waitlistConfirmed: wl.count ?? 0,
      unansweredMessages: m.count ?? 0,
    };
  });

export const saveObjectifsSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => settingsSchema.parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { error } = await (await admin()).from("objectifs_reglages").upsert({ id: true, ...data, updated_at: new Date().toISOString() });
    if (error) throw new Error("Enregistrement impossible");
    return { ok: true };
  });

export const addWeekly = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => weeklySchema.parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { error } = await (await admin()).from("indicateurs_hebdo").upsert(data, { onConflict: "semaine" });
    if (error) throw new Error("Enregistrement impossible");
    return { ok: true };
  });

export const addFollowers = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => followersSchema.parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { error } = await (await admin()).from("abonnes_instagram").insert({ abonnes: data.abonnes });
    if (error) throw new Error("Enregistrement impossible");
    return { ok: true };
  });

export const addPurchaseTest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => purchaseTestSchema.parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { error } = await (await admin()).from("tests_achat").insert(data);
    if (error) throw new Error("Enregistrement impossible");
    return { ok: true };
  });

export const deleteObjectifRow = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ table: z.enum(["indicateurs_hebdo", "tests_achat", "abonnes_instagram"]), id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { error } = await (await admin()).from(data.table).delete().eq("id", data.id);
    if (error) throw new Error("Suppression impossible");
    return { ok: true };
  });
