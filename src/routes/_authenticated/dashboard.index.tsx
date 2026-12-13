import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { LogOut } from "lucide-react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { authHead } from "@/lib/auth";

export const Route = createFileRoute("/_authenticated/dashboard/")({ staticData: { sitemap: false },
  head: () => authHead("Mon compte", "Votre espace personnel Les Parisii."),
  component: Dashboard,
});
function Dashboard() {
  const { user } = Route.useRouteContext();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function signOut() {
    setBusy(true);
    await queryClient.cancelQueries();
    queryClient.clear();
    const { error } = await supabase.auth.signOut();
    if (error) { setError("La déconnexion a échoué. Réessayez."); setBusy(false); return; }
    await navigate({ to: "/login", search: { redirect: "/dashboard" }, replace: true });
  }
  return <AuthLayout title="Mon compte"><div className="border-y border-border py-6"><p className="caption mb-2">Adresse email</p><p className="break-all">{user.email}</p></div>
    <Link to="/dashboard/admin" className="mt-6 block underline">Administration</Link>
    <Link to="/dashboard/commandes" className="mt-3 block underline">Commandes</Link>
    <Link to="/dashboard/objectifs" className="mt-3 block underline">Objectifs</Link>
    <Button onClick={() => void signOut()} disabled={busy} variant="outline" className="mt-8 h-11 w-full"><LogOut />Se déconnecter</Button>{error && <p role="alert" className="mt-4 text-destructive">{error}</p>}
  </AuthLayout>;
}