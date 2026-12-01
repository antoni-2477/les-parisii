import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Header } from "@/components/home/Header";
import { Footer } from "@/components/home/Footer";
import { ContactForm } from "@/components/contact/ContactForm";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { capProduct, CONTACT_EMAIL, INSTAGRAM_URL } from "@/lib/product";

export const Route = createFileRoute("/bonjour")({ staticData: { sitemap: true },
  head: () => ({ meta: [
    { title: "Bonjour — Les Parisii" },
    { name: "description", content: "Une question sur ta casquette ou ta commande ? Écris-nous. On répond nous-mêmes, en général sous 48 h." },
    { property: "og:title", content: "Bonjour — Les Parisii" },
    { property: "og:description", content: "Écris-nous. On répond nous-mêmes, en général sous 48 h." },
  ] }),
  component: BonjourPage,
});

const trigger = "font-caption text-base uppercase";
const content = "leading-relaxed text-muted-foreground";

function BonjourPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="mx-auto max-w-7xl px-4 pb-16 md:px-6">
        <nav aria-label="Fil d’Ariane" className="flex items-center gap-3 border-t border-border py-5 text-sm text-muted-foreground">
          <Link to="/" className="flex items-center gap-2 hover:text-foreground"><ArrowLeft className="size-4" strokeWidth={1.25} />Accueil</Link>
          <span aria-hidden="true">/</span><span>Bonjour</span>
        </nav>
        <div className="mx-auto max-w-2xl">
          <section className="py-16 md:py-24">
            <h1 className="text-6xl md:text-8xl">Bonjour.</h1>
            <p className="mt-8 text-lg leading-relaxed md:-mr-24 md:text-xl lg:-mr-40">Une question sur ta casquette, ta commande, ou juste envie de dire bonjour&nbsp;?
Écris-nous. On répond nous-mêmes, en général sous 48 h.</p>
          </section>
          <section aria-labelledby="faq" className="pb-20">
            <h2 id="faq" className="caption mb-4">Questions fréquentes</h2>
            <Accordion type="single" collapsible className="border-t border-border">
              <AccordionItem value="commande"><AccordionTrigger className={trigger}>Ma commande</AccordionTrigger>
                <AccordionContent className={content}>Elle part sous {capProduct.dispatchMinHours} à {capProduct.dispatchMaxHours} h. Au départ du colis, tu reçois un email avec le lien de suivi.</AccordionContent></AccordionItem>
              <AccordionItem value="taille"><AccordionTrigger className={trigger}>Taille</AccordionTrigger>
                <AccordionContent className={content}>Taille unique, réglable à l’arrière.</AccordionContent></AccordionItem>
              <AccordionItem value="retours"><AccordionTrigger className={trigger}>Retours</AccordionTrigger>
                <AccordionContent className={content}>Tu as {capProduct.returnDays} jours pour la retourner. Les frais de retour sont à ta charge. Une casquette retournée n’est jamais remise en vente.</AccordionContent></AccordionItem>
              <AccordionItem value="series"><AccordionTrigger className={trigger}>Prochaines séries</AccordionTrigger>
                <AccordionContent className={content}>Pour être prévenu de la prochaine série, inscris-toi sur la <Link to="/la-casquette" className="text-foreground underline">page de la casquette</Link>.</AccordionContent></AccordionItem>
            </Accordion>
          </section>
          <section aria-labelledby="ecrire" className="pb-24">
            <h2 id="ecrire" className="caption mb-8">Écris-nous</h2>
            <ContactForm />
          </section>
          <section className="grid gap-3 border-t border-border py-12 text-sm">
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-2xl underline-offset-4 hover:underline">{CONTACT_EMAIL}</a>
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="hover:opacity-60">Instagram · @lesparisii</a>
            <p className="text-muted-foreground">Presse, boutiques, collabs : même adresse.</p>
            <p className="mt-4 flex gap-6 text-muted-foreground">
              <span aria-disabled="true" className="opacity-50">Mentions légales</span>
              <span aria-disabled="true" className="opacity-50">CGV</span>
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
