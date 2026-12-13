import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { contactNotificationEmail, contactSchema, isSpam, type ContactSubject } from "./contact";

export const sendContactMessage = createServerFn({ method: "POST" })
  .inputValidator((d) => contactSchema.parse(d))
  .handler(async ({ data }) => {
    const lang = data.lang ?? "fr";
    const { assertWithinRateLimit } = await import("./rate-limit.server");
    await assertWithinRateLimit("contact", lang);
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
    const { assertAdmin } = await import("./admin.server");
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("messages_contact")
      .select("id, prenom, email, sujet, numero_commande, message, created_at, reply_body, replied_at")
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) throw new Error("Lecture impossible");
    return data;
  });

const idSchema = z.object({ id: z.string().uuid() });

export const draftContactReply = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => idSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { assertAdmin } = await import("./admin.server");
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: m } = await supabaseAdmin.from("messages_contact").select("prenom, sujet, numero_commande, message").eq("id", data.id).maybeSingle();
    if (!m) return { error: "Message introuvable." };
    const { generateReplyDraft } = await import("./contact-reply.server");
    return generateReplyDraft({ ...m, sujet: m.sujet as ContactSubject }, data.id);
  });

export const sendContactReply = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => idSchema.extend({ body: z.string().trim().min(2, "Réponse vide").max(5000) }).parse(d))
  .handler(async ({ data, context }) => {
    const { assertAdmin } = await import("./admin.server");
    await assertAdmin(context.supabase, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: m } = await supabaseAdmin.from("messages_contact").select("email, sujet, replied_at").eq("id", data.id).maybeSingle();
    if (!m) throw new Error("Message introuvable.");
    if (m.replied_at) throw new Error("Ce message a déjà reçu une réponse.");
    const { sendEmail } = await import("./email.server");
    const { replyEmailHtml, replySubject, REPLY_FROM } = await import("./contact-reply");
    const { CONTACT_EMAIL } = await import("./product");
    try {
      await sendEmail(m.email, replySubject(m.sujet as ContactSubject), replyEmailHtml(data.body), `reply-${data.id}`, CONTACT_EMAIL, REPLY_FROM);
    } catch (e) {
      console.error("reply send failed", e);
      throw new Error("L'envoi a échoué, ta réponse est conservée. Réessaie.");
    }
    const repliedAt = new Date().toISOString();
    await supabaseAdmin.from("messages_contact").update({ reply_body: data.body, replied_at: repliedAt }).eq("id", data.id);
    return { ok: true, repliedAt };
  });
