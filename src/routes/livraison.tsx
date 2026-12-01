import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Header } from "@/components/home/Header";
import { Footer } from "@/components/home/Footer";
import { CONTACT_EMAIL } from "@/lib/product";
import { formatDelay, formatShippingPrice, shippingOptions } from "@/lib/shipping";

export const Route = createFileRoute("/livraison")({ staticData: { sitemap: true },
  head: () => ({ meta: [
    { title: "Livraison — Les Parisii" },
    { name: "description", content: "Point relais Mondial Relay offert, ou à domicile avec Colissimo. Expédié depuis Paris sous 2 à 3 jours ouvrés." },
    { property: "og:title", content: "Livraison — Les Parisii" },
    { property: "og:description", content: "Point relais offert. Expédié depuis Paris sous 2 à 3 jours ouvrés." },
  ] }),
  component: LivraisonPage,
});

function LivraisonPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="mx-auto max-w-7xl px-4 pb-16 md:px-6">
        <nav aria-label="Fil d’Ariane" className="flex items-center gap-3 border-t border-border py-5 text-sm text-muted-foreground">
          <Link to="/" className="flex items-center gap-2 hover:text-foreground"><ArrowLeft className="size-4" strokeWidth={1.25} />Accueil</Link>
          <span aria-hidden="true">/</span><span>Livraison</span>
        </nav>
        <div className="mx-auto max-w-2xl">
          <section className="py-16 md:py-24">
            <h1 className="text-6xl md:text-8xl">Livraison</h1>
          </section>
          <section aria-label="Tarifs" className="grid border-t border-border">
            {shippingOptions.map((o) => (
              <div key={o.id} className="border-b border-border py-8">
                <p className="text-xl md:text-2xl">{o.label} : {formatShippingPrice(o.amountCents)}.</p>
                <p className="mt-2 text-muted-foreground">{formatDelay(o)}.</p>
              </div>
            ))}
          </section>
          <section className="grid gap-6 py-16 text-lg leading-relaxed">
            <p>On expédie sous 2 à 3 jours ouvrés après ton paiement, depuis Paris.<br />Chaque casquette part dans une boîte qui protège sa forme.<br />Dès qu’elle est expédiée,<br />tu reçois un email avec ton numéro de suivi.</p>
            <p>Pour l’instant, on livre uniquement en France métropolitaine.</p>
          </section>
          <section className="border-t border-border py-12 text-lg leading-relaxed">
            <p>Un colis abîmé ou qui n’arrive pas&nbsp;? Écris-nous à <a href={`mailto:${CONTACT_EMAIL}`} className="underline underline-offset-4">{CONTACT_EMAIL}</a><br />avec ton numéro de commande. On s’en occupe.</p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
