import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2 } from "lucide-react";
import { Header } from "@/components/home/Header";
import { Footer } from "@/components/home/Footer";
import { capProduct } from "@/lib/product";
import { getStripeEnvironment } from "@/lib/stripe";
import { getOrderSummary } from "@/utils/payments.functions";

export const Route = createFileRoute("/commande/confirmation")({ staticData: { sitemap: false },
  validateSearch: (s: Record<string, unknown>): { session_id?: string } => (typeof s["session_id"] === "string" ? { session_id: s["session_id"] } : {}),
  head: () => ({ meta: [
    { title: "Merci pour votre commande — Les Parisii" },
    { name: "description", content: "Confirmation de votre commande de La Casquette Les Parisii." },
    { property: "og:title", content: "Merci pour votre commande — Les Parisii" },
    { property: "og:description", content: "Votre casquette Les Parisii est en route." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  ssr: false,
  component: Confirmation,
});

function Confirmation() {
  const { session_id } = Route.useSearch();
  const q = useQuery({
    queryKey: ["order", session_id],
    enabled: !!session_id,
    queryFn: async () => {
      const r = await getOrderSummary({ data: { sessionId: session_id!, environment: getStripeEnvironment() } });
      if ("error" in r) throw new Error(r.error);
      return r;
    },
  });
  const o = q.data;
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="mx-auto max-w-2xl border-t border-border px-4 py-14 md:px-6">
        {!session_id || q.isError ? (
          <><h1 className="text-4xl">Commande introuvable</h1><p className="mt-4 text-muted-foreground">Nous n’avons pas pu retrouver cette commande.</p></>
        ) : !o ? (
          <p className="text-muted-foreground">Chargement de votre commande…</p>
        ) : (
          <>
            <CheckCircle2 className="size-8" strokeWidth={1.25} />
            <h1 className="mt-4 text-4xl md:text-5xl">{o.paid ? "Merci pour votre commande." : "Paiement en cours de validation."}</h1>
            <p className="mt-4 text-lg italic">{o.paid ? "Votre casquette sera bientôt à Paris… ou chez vous." : "Vous recevrez une confirmation dès que le paiement sera validé."}</p>
            <dl className="mt-10 grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 border-y border-border py-6 text-sm">
              <dt className="text-muted-foreground">Produit</dt><dd>{capProduct.name}</dd>
              <dt className="text-muted-foreground">Quantité</dt><dd>{o.quantity}</dd>
              <dt className="text-muted-foreground">Total</dt><dd>{o.total.toLocaleString("fr-FR", { style: "currency", currency: o.currency.toUpperCase() })}</dd>
              {o.address.length > 0 && (<><dt className="text-muted-foreground">Livraison</dt><dd>{o.name && <span className="block">{o.name}</span>}{o.address.map((l) => <span key={l} className="block">{l}</span>)}</dd></>)}
            </dl>
            <p className="mt-6 text-sm">Expédition sous {capProduct.dispatchMinHours}–{capProduct.dispatchMaxHours} h · Retours sous {capProduct.returnDays} jours (frais à ta charge).</p>
          </>
        )}
        <Link to="/" className="caption mt-10 inline-block underline">Retour à l’accueil</Link>
      </main>
      <Footer />
    </div>
  );
}
