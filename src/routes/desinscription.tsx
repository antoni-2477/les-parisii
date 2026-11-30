import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect } from "react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { authHead } from "@/lib/auth";
import { unsubscribeWaitlist } from "@/lib/waitlist.functions";

export const Route = createFileRoute("/desinscription")({ staticData: { sitemap: false },
  validateSearch: (s: Record<string, unknown>): { token?: string } => (typeof s["token"] === "string" ? { token: s["token"] } : {}),
  head: () => authHead("Désinscription", "Désinscription de la liste d'attente Les Parisii."),
  component: Unsubscribe,
});

function Unsubscribe() {
  const { token } = Route.useSearch();
  const fn = useServerFn(unsubscribeWaitlist);
  const m = useMutation({ mutationFn: (t: string) => fn({ data: { token: t } }) });
  const { mutate } = m;
  useEffect(() => { if (token) mutate(token); }, [token, mutate]);
  return (
    <AuthLayout title="Désinscription">
      {!token || m.isError ? <p role="alert">Ce lien de désinscription n'est pas valide.</p>
        : m.isSuccess ? <p role="status">Vous êtes désinscrit : vous ne recevrez plus d'emails sur les prochaines séries.</p>
        : <p>Désinscription en cours…</p>}
      <Link to="/" className="mt-6 inline-block underline">Retour à l'accueil</Link>
    </AuthLayout>
  );
}
