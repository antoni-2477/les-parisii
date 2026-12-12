import { z } from "zod";
import { esc } from "./orders";

export const CONTACT_SUBJECTS = [
  { value: "commande", label: "Ma commande" },
  { value: "retour", label: "Retour" },
  { value: "presse", label: "Presse & collab" },
  { value: "autre", label: "Autre" },
] as const;
export type ContactSubject = (typeof CONTACT_SUBJECTS)[number]["value"];

export const subjectLabel = (s: ContactSubject) => CONTACT_SUBJECTS.find((x) => x.value === s)?.label ?? s;

export const contactSchema = z
  .object({
    prenom: z.string().trim().min(1, "contact.err.firstName").max(100, "contact.err.max100"),
    email: z.string().trim().toLowerCase().email("contact.err.email").max(255, "contact.err.emailLong"),
    sujet: z.enum(["commande", "retour", "presse", "autre"], { message: "contact.err.subject" }),
    numeroCommande: z.string().trim().max(30, "contact.err.orderLong").optional(),
    message: z.string().trim().min(10, "contact.err.messageShort").max(2000, "contact.err.max2000"),
    website: z.string().max(200).optional(),
    lang: z.enum(["fr", "en"]).optional(),
  })
  .transform((d) => ({ ...d, numeroCommande: d.sujet === "commande" && d.numeroCommande ? d.numeroCommande : undefined }));
export type ContactInput = z.input<typeof contactSchema>;

/** A filled honeypot means a bot: pretend success, store nothing. */
export const isSpam = (d: { website?: string | undefined }) => Boolean(d.website && d.website.length > 0);

export function contactNotificationEmail(m: { prenom: string; email: string; sujet: ContactSubject; numeroCommande?: string | undefined; message: string }) {
  const rows: [string, string][] = [
    ["Prénom", m.prenom],
    ["Email", m.email],
    ["Sujet", subjectLabel(m.sujet)],
    ...(m.numeroCommande ? [["Commande", m.numeroCommande] as [string, string]] : []),
  ];
  const html = `<!doctype html><html><body style="margin:0;background:#ffffff;font-family:Georgia,serif;color:#000">
<div style="max-width:560px;margin:0 auto;padding:32px 24px">
<p style="font-size:20px;margin:0 0 20px">Nouveau message depuis la page Bonjour.</p>
<table style="font-size:14px;border-collapse:collapse;margin-bottom:20px">${rows.map(([k, v]) => `<tr><td style="padding:4px 16px 4px 0;color:#666">${esc(k)}</td><td style="padding:4px 0">${esc(v)}</td></tr>`).join("")}</table>
<div style="border-top:1px solid #000;padding-top:16px;font-size:15px;line-height:1.6;white-space:pre-wrap">${esc(m.message)}</div>
<p style="font-size:12px;color:#666;margin-top:24px">Réponds directement à cet email pour écrire à ${esc(m.prenom)}.</p>
</div></body></html>`;
  return { subject: `Bonjour · ${subjectLabel(m.sujet)} · ${m.prenom}`, html };
}
