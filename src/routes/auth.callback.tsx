import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { authHead, safeDashboardRedirect } from "@/lib/auth";
export const Route = createFileRoute("/auth/callback")({ staticData: { sitemap: false }, head: () => authHead("Confirmation de connexion", "Confirmation de votre connexion Les Parisii."), component: Callback });
function Callback() {
  const navigate = useNavigate(); const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    async function finish() {
      try {
        const params = new URLSearchParams(window.location.search);
        const code = params.get("code");
        if (code) { const { error } = await supabase.auth.exchangeCodeForSession(code); if (error) throw error; }
        const { data, error } = await supabase.auth.getUser();
        if (error || !data.user) throw new Error("Missing session");
        if (!active) return;
        const destination = safeDashboardRedirect(sessionStorage.getItem("parisii-destination"));
        sessionStorage.removeItem("parisii-destination");
        await navigate({ to: destination, replace: true });
      } catch { if (active) setFailed(true); }
    }
    void finish(); return () => { active = false; };
  }, [navigate]);
  return <AuthLayout title="Confirmation de connexion">{failed ? <div><p role="alert">Ce lien est invalide ou a expiré.</p><Link to="/login" search={{ redirect: "/dashboard" }} className="mt-5 block underline">Retour à la connexion</Link></div> : <p role="status" className="text-center">Connexion en cours…</p>}</AuthLayout>;
}