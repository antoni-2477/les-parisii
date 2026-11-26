import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Header } from "@/components/home/Header";
import { Footer } from "@/components/home/Footer";
import { Button } from "@/components/ui/button";
import carteAsset from "@/assets/card-carte-livre.png.asset.json";
import pieceAsset from "@/assets/piece-or-parisii.png.asset.json";
import pilierAsset from "@/assets/pilier-des-nautes.png.asset.json";

export const Route = createFileRoute("/les-parisii")({ staticData: { sitemap: true },
  head: () => ({ meta: [
    { title: "Les Parisii, peuple de la Seine — Avant Paris" },
    { name: "description", content: "Avant Paris, il y avait les Parisii : bateliers gaulois de la Seine, statères d'or, Pilier des Nautes, et le nom qui a traversé les siècles." },
    { property: "og:title", content: "Les Parisii, peuple de la Seine" },
    { property: "og:description", content: "L'histoire du peuple gaulois qui a donné son nom à Paris, et inspiré le nôtre." },
    { property: "og:type", content: "article" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: ParisiiPage,
});

function ParisiiPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="mx-auto max-w-7xl px-4 pb-16 md:px-6">
        <nav aria-label="Fil d’Ariane" className="flex items-center gap-3 border-t border-border py-5 text-sm text-muted-foreground">
          <Link to="/" className="flex items-center gap-2 hover:text-foreground"><ArrowLeft className="size-4" strokeWidth={1.25} />Accueil</Link>
          <span aria-hidden="true">/</span><span>Les Parisii</span>
        </nav>

        <header className="mx-auto max-w-3xl py-8 text-center">
          <p className="caption mb-4">Histoire</p>
          <h1 className="text-5xl leading-tight md:text-6xl">Les Parisii, peuple de la Seine</h1>
          <p className="mt-5 text-xl italic md:text-2xl">Avant Paris, il y avait les Parisii.</p>
        </header>

        <img src={carteAsset.url} alt="Livre ancien ouvert sur la carte du territoire des Parisii" className="aspect-[16/7] w-full object-cover" />

        <section className="mx-auto max-w-2xl space-y-5 py-12 text-lg leading-relaxed">
          <p>Vers le III<sup>e</sup> siècle avant notre ère, ce peuple gaulois s’installe sur les rives de la Seine. Bateliers, marchands, artisans, ils tiennent le fleuve et ses échanges. Au cœur de leur territoire, il y a Lutèce.</p>
          <p>En 52 avant J.-C., ils se soulèvent contre Rome aux côtés de Vercingétorix. Ils préfèrent brûler leur ville et ses ponts plutôt que de la livrer.</p>
        </section>

        <section className="grid items-center gap-8 border-t border-border py-12 md:grid-cols-2 md:gap-14">
          <img src={pieceAsset.url} alt="Gravure d'un statère d'or" loading="lazy" className="mx-auto w-full max-w-md md:order-2" />
          <div className="md:order-1 md:pl-8">
            <h2 className="text-4xl">L’or et le cheval</h2>
            <p className="mt-5 max-w-md text-lg leading-relaxed">Les Parisii frappent des statères d’or parmi les plus beaux de toute la Gaule. D’un côté, un profil aux mèches en volutes. De l’autre, un cheval stylisé lancé au galop, surmonté d’un filet. C’est un graphisme audacieux, presque moderne, et deux mille ans plus tard il n’a pas pris une ride.</p>
          </div>
        </section>

        <section className="grid items-center gap-8 border-t border-border py-12 md:grid-cols-2 md:gap-14">
          <img src={pilierAsset.url} alt="Gravure du Pilier des Nautes" loading="lazy" className="mx-auto w-full max-w-sm" />
          <div className="md:pr-8">
            <h2 className="text-4xl">Le Pilier des Nautes</h2>
            <p className="mt-5 max-w-md text-lg leading-relaxed">Le plus vieux monument de Paris, ce sont eux. Sous Tibère, les bateliers de Lutèce élèvent un pilier sculpté où les dieux romains côtoient les dieux gaulois, dont Ésus et Cernunnos. Il a été retrouvé en 1711 sous Notre-Dame et on peut le voir aujourd’hui au musée de Cluny. Le navire qui figure sur les armoiries de Paris vient de ces nautes.</p>
          </div>
        </section>

        <section className="mx-auto max-w-3xl border-t border-border py-14 text-center">
          <h2 className="text-4xl">De Lutèce à Paris</h2>
          <p className="mt-5 text-lg leading-relaxed">Lutèce devient romaine, puis au IV<sup>e</sup> siècle elle prend le nom de son peuple : Paris.</p>
          <blockquote className="mt-10 text-3xl italic leading-snug md:text-4xl">Le nom des Parisii a traversé les siècles, et aujourd’hui nous le portons.</blockquote>
          <Button asChild className="mt-10 h-auto rounded-none px-8 py-3 text-base shadow-none"><Link to="/la-casquette">Découvrir la casquette</Link></Button>
        </section>
      </main>
      <Footer />
    </div>
  );
}
