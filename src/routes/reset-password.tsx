import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/auth/AuthProvider";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authError, authHead } from "@/lib/auth";
export const Route = createFileRoute("/reset-password")({ staticData: { sitemap: false }, head: () => authHead("Nouveau mot de passe", "Définissez un nouveau mot de passe pour votre compte Les Parisii."), component: ResetPassword });
function ResetPassword() {
  const { user, loading, recovery } = useAuth(); const navigate = useNavigate();
  const [busy, setBusy] = useState(false); const [error, setError] = useState(""); const [done, setDone] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setError("");
    const form = new FormData(e.currentTarget); const password = String(form.get("password") ?? "");
    if (password !== form.get("confirmation")) { setError("Les mots de passe ne correspondent pas."); return; }
    if (!user || !recovery) { setError("Ce lien est invalide ou a expiré."); return; }
    setBusy(true);
    try { const { error } = await supabase.auth.updateUser({ password }); if (error) setError(authError(error.message)); else { sessionStorage.removeItem("parisii-recovery"); setDone(true); } }
    catch { setError("Le mot de passe n’a pas pu être modifié. Réessayez."); } finally { setBusy(false); }
  }
  return <AuthLayout title="Nouveau mot de passe">{done ? <div><p role="status" className="mb-6">Votre mot de passe a été modifié.</p><Button className="w-full" onClick={() => void navigate({ to: "/dashboard", replace: true })}>Accéder à mon compte</Button></div> : loading ? <p role="status">Vérification du lien…</p> : !user || !recovery ? <div><p role="alert">Ce lien est invalide ou a expiré.</p><Link to="/forgot-password" className="mt-5 block underline">Recevoir un nouveau lien</Link></div> : <form className="space-y-5" onSubmit={(e) => void submit(e)}><div><label htmlFor="password" className="mb-2 block text-sm">Nouveau mot de passe</label><Input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required className="h-11" /></div><div><label htmlFor="confirmation" className="mb-2 block text-sm">Confirmer le mot de passe</label><Input id="confirmation" name="confirmation" type="password" autoComplete="new-password" minLength={8} required className="h-11" /></div>{error && <p role="alert" className="text-destructive">{error}</p>}<Button disabled={busy} className="h-11 w-full">{busy ? "Veuillez patienter…" : "Enregistrer le mot de passe"}</Button></form>}</AuthLayout>;
}