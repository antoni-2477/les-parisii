import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { contactNotificationEmail, contactSchema, isSpam } from "./contact";

export const sendContactMessage = createServerFn({ method: "POST" })
  .inputValidator((d) => contactSchema.parse(d))
  .handler(async ({ data }) => {
    if (isSpam(data)) return { ok: true };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin
      .from("messages_contact")
      .insert({ prenom: data.prenom, email: data.email, sujet: data.sujet, numero_commande: data.numeroCommande ?? null, message: data.message })
      .select("id")
      .single();
    if (error || !row) {
      console.error("contact insert failed", error);
      throw new Error("Envoi impossible pour le moment. Réessaie dans un instant.");
    }
    try {
      const { sendEmail } = await import("./email.server");
      const { CONTACT_EMAIL } = await import("./product");
      const mail = contactNotificationEmail(data);
      await sendEmail(CONTACT_EMAIL, mail.subject, mail.html, `contact-${row.id}`, data.email);
      await supabaseAdmin.from("messages_contact").update({ notified_at: new Date().toISOString() }).eq("id", row.id);
    } catch (e) {
      console.error("contact notification failed", e);
    }
    return { ok: true };
  });

export const listContactMessages = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (!isAdmin) throw new Error("Accès réservé aux administrateurs");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("messages_contact")
      .select("id, prenom, email, sujet, numero_commande, message, created_at")
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) throw new Error("Lecture impossible");
    return data;
  });
