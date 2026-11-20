import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { useAuth } from "@/components/auth/AuthProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authError, authHead, safeDashboardRedirect } from "@/lib/auth";

export const Route = createFileRoute("/login")({ staticData: { sitemap: false },
  validateSearch: (search: Record<string, unknown>) => ({ redirect: safeDashboardRedirect(search["redirect"]) }),
  head: () => authHead("Connexion et inscription", "Connectez-vous ou créez votre compte Les Parisii."),
  component: Login,
});
function Login() {
  const { redirect: destination } = Route.useSearch();
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [signup, setSignup] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  useEffect(() => { if (!loading && user) void navigate({ to: destination, replace: true }); }, [loading, user, navigate, destination]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setMessage(""); setBusy(true);
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    try {
      const result = signup ? await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } }) : await supabase.auth.signInWithPassword({ email, password });
      if (result.error) { setError(authError(result.error.message)); return; }
      if (signup) { setMessage("Vérifiez votre boîte email : un lien vous permet de confirmer votre inscription."); return; }
      await navigate({ to: destination, replace: true });
    } catch { setError("La connexion est indisponible. Veuillez réessayer."); } finally { setBusy(false); }
  }
  async function google() {
    setBusy(true); setError("");
    sessionStorage.setItem("parisii-destination", destination);
    try {
      const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: `${window.location.origin}/auth/callback` });
      if (result.error) { setError(authError(result.error.message)); return; }
      if (result.redirected) return;
      const { data } = await supabase.auth.getUser();
      if (data.user) await navigate({ to: destination, replace: true });
      else setError("La connexion Google n’a pas abouti. Réessayez.");
    } catch { setError("La connexion Google est indisponible. Réessayez."); } finally { setBusy(false); }
  }
  return <AuthLayout title={signup ? "Créer mon compte" : "Se connecter"}>
    <div className="mb-7 grid grid-cols-2 border-b border-border" role="tablist" aria-label="Compte">
      <Button role="tab" aria-selected={!signup} variant="ghost" className={!signup ? "border-b-2 border-primary" : "text-muted-foreground"} onClick={() => { setSignup(false); setError(""); setMessage(""); }}>Connexion</Button>
      <Button role="tab" aria-selected={signup} variant="ghost" className={signup ? "border-b-2 border-primary" : "text-muted-foreground"} onClick={() => { setSignup(true); setError(""); setMessage(""); }}>Inscription</Button>
    </div>
    <GoogleButton onClick={() => void google()} disabled={busy} />
    <div className="my-6 flex items-center gap-4 text-sm text-muted-foreground"><span className="h-px flex-1 bg-border" />ou par email<span className="h-px flex-1 bg-border" /></div>
    <form onSubmit={(e) => void submit(e)} className="space-y-5">
      <div><label htmlFor="email" className="mb-2 block text-sm">Email</label><Input id="email" name="email" type="email" autoComplete="email" required className="h-11" /></div>
      <div><label htmlFor="password" className="mb-2 block text-sm">Mot de passe</label><Input id="password" name="password" type="password" autoComplete={signup ? "new-password" : "current-password"} minLength={signup ? 8 : undefined} required className="h-11" />{signup && <p className="mt-2 text-sm text-muted-foreground">8 caractères minimum.</p>}</div>
      {!signup && <Link to="/forgot-password" className="block text-right text-sm underline underline-offset-4">Mot de passe oublié ?</Link>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {message && <p role="status" className="border-l-2 border-primary pl-4 text-sm leading-relaxed">{message}</p>}
      <Button disabled={busy} type="submit" className="h-11 w-full font-caption text-base uppercase">{busy ? "Veuillez patienter…" : signup ? "Créer mon compte" : "Se connecter"}</Button>
    </form>
  </AuthLayout>;
}