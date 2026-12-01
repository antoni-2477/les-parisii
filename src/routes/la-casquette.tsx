import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, RotateCcw, Truck } from "lucide-react";
import { Header } from "@/components/home/Header";
import { Footer } from "@/components/home/Footer";
import { ProductGallery } from "@/components/product/ProductGallery";
import { CapCheckout } from "@/components/product/CapCheckout";
import { PaymentTestModeBanner } from "@/components/PaymentTestModeBanner";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { capProduct } from "@/lib/product";

export const Route = createFileRoute("/la-casquette")({ staticData: { sitemap: true },
  head: () => ({ meta: [
    { title: "La Casquette Les Parisii — Bleu marine · 45 €" },
    { name: "description", content: "La Casquette Les Parisii en coton, bleu marine et monogramme blanc brodé. Sous-visière rouge, taille ajustable. Découvrez ses quatre vues." },
    { property: "og:title", content: "La Casquette Les Parisii — Bleu marine · 45 €" },
    { property: "og:description", content: "La casquette essentielle du quotidien parisien. Coton, monogramme brodé et sous-visière rouge." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: ProductPage,
});

function ProductPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <PaymentTestModeBanner />
      <Header />
      <main className="mx-auto max-w-7xl px-4 pb-14 md:px-6">
        <nav aria-label="Fil d’Ariane" className="flex items-center gap-3 border-t border-border py-5 text-sm text-muted-foreground">
          <Link to="/" className="flex items-center gap-2 hover:text-foreground"><ArrowLeft className="size-4" strokeWidth={1.25} />Accueil</Link>
          <span aria-hidden="true">/</span><span>La Casquette</span>
        </nav>
        <section className="grid items-start gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
          <ProductGallery />
          <div className="min-w-0 lg:pt-8">
            <p className="caption mb-4">Les Parisii</p>
            <h1 className="text-4xl leading-tight md:text-5xl">{capProduct.name}</h1>
            <p className="mt-4 text-2xl italic">{capProduct.price} €</p>
            <p className="mt-2 text-sm text-muted-foreground"><Link to="/livraison" className="underline-offset-4 hover:text-foreground hover:underline">Livraison offerte en point relais</Link></p>
            <p className="mt-6 max-w-md text-base leading-relaxed">L’essentiel du quotidien parisien. Une casquette sobre, pensée pour la ville et ceux qui la vivent, vraiment.</p>
            <dl className="mt-7 grid grid-cols-[auto_1fr] gap-x-5 gap-y-3 border-y border-border py-5 text-sm">
              <dt className="text-muted-foreground">Coloris</dt><dd>Bleu marine · sous-visière rouge</dd>
              <dt className="text-muted-foreground">Taille</dt><dd>Unique, ajustable</dd>
            </dl>
            <CapCheckout />
            <div className="my-7 grid gap-3 text-sm">
              <p className="flex items-center gap-3"><Truck className="size-4 shrink-0" strokeWidth={1.25} />Expédition sous {capProduct.dispatchMinHours}–{capProduct.dispatchMaxHours} h</p>
              <p className="flex items-center gap-3"><RotateCcw className="size-4 shrink-0" strokeWidth={1.25} />Retours sous {capProduct.returnDays} jours (frais à ta charge)</p>
            </div>
            <Accordion type="multiple" defaultValue={["description"]} className="border-t border-border">
              <AccordionItem value="description">
                <AccordionTrigger className="font-caption text-base uppercase">Description & détails</AccordionTrigger>
                <AccordionContent className="leading-relaxed text-muted-foreground">Une silhouette classique à six panneaux, une visière courbe et le monogramme Les Parisii brodé en blanc. La sous-visière rouge signe le contraste ; la patte arrière permet d’ajuster la tenue. Étiquette Les Parisii à l’intérieur.</AccordionContent>
              </AccordionItem>
              <AccordionItem value="materials">
                <AccordionTrigger className="font-caption text-base uppercase">Matières & entretien</AccordionTrigger>
                <AccordionContent className="leading-relaxed text-muted-foreground"><p>{capProduct.cottonPercent} % coton.</p><p className="mt-2">Pour préserver la broderie et la forme, privilégiez un nettoyage délicat à la main et un séchage à l’air libre.</p></AccordionContent>
              </AccordionItem>
              <AccordionItem value="delivery">
                <AccordionTrigger className="font-caption text-base uppercase">Livraison & retours</AccordionTrigger>
                <AccordionContent className="leading-relaxed text-muted-foreground"><p>Votre commande est expédiée sous {capProduct.dispatchMinHours} à {capProduct.dispatchMaxHours} heures.</p><p className="mt-2">Les retours sont acceptés sous {capProduct.returnDays} jours, frais de retour à ta charge.</p></AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}