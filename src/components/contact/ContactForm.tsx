import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CONTACT_SUBJECTS, contactSchema, type ContactInput, type ContactSubject } from "@/lib/contact";
import { useLang } from "@/i18n/useLang";
import { sendContactMessage } from "@/lib/contact.functions";
import { useTranslation } from "react-i18next";

type Errors = Partial<Record<"prenom" | "email" | "sujet" | "numeroCommande" | "message", string | undefined>>;
const field = "h-12 rounded-none border-0 border-b border-foreground bg-transparent px-0 shadow-none focus-visible:ring-0";

export function ContactForm() {
  const { t } = useTranslation();
  const lang = useLang();
  const send = useServerFn(sendContactMessage);
  const [form, setForm] = useState({ prenom: "", email: "", sujet: "" as ContactSubject | "", numeroCommande: "", message: "", website: "" });
  const [errors, setErrors] = useState<Errors>({});
  const m = useMutation({ mutationFn: (data: ContactInput) => send({ data }) });
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => { setForm((f) => ({ ...f, [k]: e.target.value })); setErrors((x) => ({ ...x, [k]: undefined })); };

  if (m.isSuccess) return <p role="status" className="py-16 text-3xl italic">{t("contact.success")}</p>;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const r = contactSchema.safeParse(form);
    if (!r.success) {
      const next: Errors = {};
      for (const i of r.error.issues) { const k = i.path[0] as keyof Errors; if (k && !next[k]) next[k] = i.message; }
      setErrors(next);
      return;
    }
    setErrors({});
    m.mutate({ ...r.data, lang });
  };
  const err = (k: keyof Errors) => errors[k] && <p id={`${k}-err`} className="mt-2 text-sm text-destructive">{t(errors[k] ?? "")}</p>;

  return (
    <form onSubmit={submit} noValidate className="grid gap-8">
      <div className="grid gap-8 md:grid-cols-2">
        <div><label htmlFor="prenom" className="caption text-xs">{t("contact.firstName")}</label><Input id="prenom" autoComplete="given-name" maxLength={100} value={form.prenom} onChange={set("prenom")} aria-invalid={!!errors.prenom} className={field} />{err("prenom")}</div>
        <div><label htmlFor="email" className="caption text-xs">{t("contact.email")}</label><Input id="email" type="email" autoComplete="email" maxLength={255} value={form.email} onChange={set("email")} aria-invalid={!!errors.email} className={field} />{err("email")}</div>
      </div>
      <fieldset>
        <legend className="caption text-xs">{t("contact.subject")}</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {CONTACT_SUBJECTS.map((s) => (
            <button type="button" key={s.value} aria-pressed={form.sujet === s.value} onClick={() => setForm((f) => ({ ...f, sujet: s.value }))}
              className={`border border-foreground px-4 py-2 text-sm ${form.sujet === s.value ? "bg-foreground text-background" : "hover:bg-foreground/5"}`}>{t(`contact.subjects.${s.value}`)}</button>
          ))}
        </div>
        {err("sujet")}
      </fieldset>
      {form.sujet === "commande" && (
        <div><label htmlFor="numeroCommande" className="caption text-xs">{t("contact.orderNumber")}</label><Input id="numeroCommande" placeholder="LP-0037" maxLength={30} value={form.numeroCommande} onChange={set("numeroCommande")} className={field} />{err("numeroCommande")}</div>
      )}
      <div><label htmlFor="message" className="caption text-xs">{t("contact.message")}</label><Textarea id="message" rows={6} maxLength={2000} value={form.message} onChange={set("message")} aria-invalid={!!errors.message} className="mt-2 rounded-none border-foreground bg-transparent shadow-none focus-visible:ring-0" />{err("message")}</div>
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 overflow-hidden">
        <label htmlFor="website">{t("contact.website")}</label><input id="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set("website")} />
      </div>
      <div>
        <Button type="submit" disabled={m.isPending} className="h-12 w-full rounded-none uppercase md:w-auto md:px-12">{m.isPending ? t("contact.sending") : t("contact.send")}</Button>
        {m.isError && <p role="alert" className="mt-3 text-sm text-destructive">{m.error instanceof Error ? m.error.message : t("contact.sendError")}</p>}
        <p className="mt-4 max-w-md text-xs text-muted-foreground">{t("contact.privacy")}</p>
      </div>
    </form>
  );
}
