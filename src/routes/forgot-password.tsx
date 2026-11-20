import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authError, authHead } from "@/lib/auth";
export const Route = createFileRoute("/forgot-password")({ staticData: { sitemap: false }, head: () => authHead("Mot de passe oublié", "Recevez un lien pour retrouver votre compte Les Parisii."), component: ForgotPassword });
function ForgotPassword() {
  const [busy, setBusy] = useState(false); const [message, setMessage] = useState(""); const [error, setError] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError(""); setMessage("");
    const email = String(new FormData(e.currentTarget).get("email") ?? "").trim();
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
      if (error) setError(authError(error.message)); else setMessage("Si un compte correspond à cette adresse, vous recevrez un lien de réinitialisation par email.");
    } catch { setError("La demande a échoué. Réessayez."); } finally { setBusy(false); }
  }
  return <AuthLayout title="Mot de passe oublié"><form onSubmit={(e) => void submit(e)} className="space-y-5"><div><label htmlFor="email" className="mb-2 block text-sm">Email</label><Input id="email" name="email" type="email" autoComplete="email" required className="h-11" /></div>{error && <p role="alert" className="text-destructive">{error}</p>}{message && <p role="status" className="text-sm leading-relaxed">{message}</p>}<Button type="submit" disabled={busy} className="h-11 w-full">{busy ? "Veuillez patienter…" : "Recevoir le lien"}</Button></form><Link to="/login" search={{ redirect: "/dashboard" }} className="mt-6 block text-center text-sm underline">Retour à la connexion</Link></AuthLayout>;
}