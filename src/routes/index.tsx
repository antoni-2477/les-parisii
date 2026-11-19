import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Instagram } from "lucide-react";
import { Header } from "@/components/home/Header";
import { Logo } from "@/components/home/Placeholder";
import heroAsset from "@/assets/hero-sami-maelle-ligne7.jpg.asset.json";
import territoireAsset from "@/assets/card-territoire.jpg.asset.json";
import dessinAsset from "@/assets/card-dessin-monogramme.jpg.asset.json";
import toitsAsset from "@/assets/card-toits-paris.jpg.asset.json";
import duoAsset from "@/assets/gallery-maelle-emma.jpg.asset.json";
import feteAsset from "@/assets/gallery-fete-mansart.jpg.asset.json";
import veloAsset from "@/assets/gallery-karim-velo.jpg.asset.json";
import capAsset from "@/assets/cap-navy.png.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Les Parisii — La casquette parisienne, 45 €" },
      { name: "description", content: "La Casquette Les Parisii : l'essentiel du quotidien parisien. Sobre, premium, pensée pour ceux qui vivent la ville." },
      { property: "og:title", content: "Les Parisii — Paris se porte tous les jours" },
      { property: "og:description", content: "Une casquette iconique, sobre et premium, pensée pour la ville et ceux qui la vivent." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const btnDark = "inline-block bg-primary px-8 py-2 text-primary-foreground transition-opacity hover:opacity-80";

const gallery = [
  { caption: "Maëlle & Emma — Bastille — 21h22", src: duoAsset.url },
  { caption: "Café de la rue Mansart — 19h42", src: feteAsset.url },
  { caption: "Karim — Quai de Valmy — 15h08", src: veloAsset.url },
];

const cards = [
  { t: "Avant Paris, les Parisii", d: "Le peuple qui a donné son nom à la ville et inspiré le nôtre.", img: "Carte ancienne du territoire des Parisii", src: territoireAsset.url },
  { t: "Paris en cinq lettres", d: "Du premier trait de crayon à la broderie", img: "Dessin du monogramme Les Parisii", src: dessinAsset.url },
  { t: "Paris, à force d'y vivre", d: "Une ville qui nous inspire et où l'on se sent chez nous.", img: "Toits de Paris", src: toitsAsset.url },
];

function Index() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="mx-auto max-w-7xl px-4 md:px-6">
        {/* Hero */}
        <section className="relative grid min-h-[480px] overflow-hidden bg-hero-overlay text-primary-foreground md:grid-cols-2">
          <img src={heroAsset.url} alt="Sami et Maëlle dans la ligne 7 du métro" className="absolute inset-0 h-full w-full object-cover object-right" />
          <div className="relative z-10 flex flex-col justify-center gap-6 bg-hero-overlay/60 p-8 md:bg-transparent md:p-14">
            <h1 className="text-5xl leading-[1.05] md:text-6xl">Paris se porte<br />tous les jours.</h1>
            <p className="text-lg italic md:text-xl">
              Paris se vit, elle ne se joue pas.<br />Une ville monde, intime et toujours en mouvement.
            </p>
            <a href="#" className="w-fit bg-primary-foreground px-8 py-3 font-medium uppercase text-primary hover:opacity-85">
              Commandez ici
            </a>
            <p className="caption mt-6">Sami & Maëlle — Ligne 7 — 23h17</p>
          </div>
        </section>

        {/* Produit */}
        <section className="grid gap-8 py-10 md:grid-cols-[1.15fr_1fr] md:gap-0">
          <div className="flex items-center justify-center md:border-r md:border-border md:pr-6">
            <img src={capAsset.url} alt="Casquette Les Parisii bleu marine" className="aspect-[4/3] w-full max-w-[634px] object-contain" />
          </div>
          <div className="flex flex-col justify-center gap-4 border-t border-border pt-8 md:border-t-0 md:pl-14 md:pt-0">
            <h2 className="text-5xl">La Casquette</h2>
            <p className="max-w-md">
              L'essentiel du quotidien Parisien. Une casquette iconique, sobre et premium, pensée pour la ville et ceux qui la vivent, vraiment.
            </p>
            <p className="text-2xl italic">45€</p>
            <a href="#" className={`${btnDark} w-fit`}>Voir le produit</a>
          </div>
        </section>

        {/* Galerie */}
        <section className="grid gap-6 pb-8 md:grid-cols-3 md:gap-4">
          {gallery.map((g) => (
            <figure key={g.caption}>
              <img src={g.src} alt={g.caption} loading="lazy" className="aspect-[16/10] w-full object-cover" />
              <figcaption className="caption mt-2">{g.caption}</figcaption>
            </figure>
          ))}
        </section>

        {/* Manifeste */}
        <section className="grid gap-6 border-y border-border py-8 md:grid-cols-[1.2fr_1fr] md:gap-0">
          <blockquote className="text-2xl italic leading-snug md:border-r md:border-border md:px-8 md:text-3xl">
            Avant Paris, il y avait les Parisii.<br />Aujourd'hui, il y a ceux qui vivent la ville.
          </blockquote>
          <div className="flex flex-col justify-center gap-3 md:pl-12">
            <p>Une communauté de Parisiens d'aujourd'hui.<br />Curieux, exigeants, ancrés dans leur ville.</p>
            <a href="#" className={`${btnDark} w-fit`}>Lire le manifeste</a>
          </div>
        </section>

        {/* Les Parisii */}
        <section className="py-8">
          <h2 className="mb-6 text-5xl md:px-8">Les Parisii</h2>
          <div className="grid gap-8 md:grid-cols-3 md:gap-5">
            {cards.map((c) => (
              <a key={c.t} href="#" className="group block">
                <img src={c.src} alt={c.img} loading="lazy" className="aspect-[16/9] w-full object-cover" />
                <h3 className="mt-3 text-2xl">{c.t}</h3>
                <p className="mt-1 max-w-xs">
                  {c.d} <ArrowRight className="inline size-4 transition-transform group-hover:translate-x-1" strokeWidth={1.5} />
                </p>
              </a>
            ))}
          </div>
        </section>
      </main>

      <footer className="mx-auto max-w-7xl px-4 pb-10 md:px-6">
        <div className="flex items-center justify-between border-t border-border pt-5">
          <Logo className="h-10" />
          <div className="flex items-center gap-4">
            <a href="#" aria-label="Instagram"><Instagram className="size-5" strokeWidth={1.5} /></a>
            <a href="#" aria-label="Spotify" className="caption">Spotify</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
