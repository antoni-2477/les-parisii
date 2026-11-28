import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Header } from "@/components/home/Header";
import { Footer } from "@/components/home/Footer";
import { Button } from "@/components/ui/button";
import photoAsset from "@/assets/manifeste-femme-mur.jpg.asset.json";
import logoAsset from "@/assets/logo-parisii-2.png.asset.json";

export const Route = createFileRoute("/manifeste")({ staticData: { sitemap: true },
  head: () => ({ meta: [
    { title: "Le manifeste — Les Parisii" },
    { name: "description", content: "New York a sa casquette. Paris n'en avait pas. Le manifeste Les Parisii." },
    { property: "og:title", content: "Le manifeste Les Parisii" },
    { property: "og:description", content: "New York a sa casquette. Paris n'en avait pas." },
    { property: "og:type", content: "article" },
  ] }),
  component: ManifestePage,
});

function ManifestePage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="mx-auto max-w-7xl px-4 pb-16 md:px-6">
        <nav aria-label="Fil d’Ariane" className="flex items-center gap-3 border-t border-border py-5 text-sm text-muted-foreground">
          <Link to="/" className="flex items-center gap-2 hover:text-foreground"><ArrowLeft className="size-4" strokeWidth={1.25} />Accueil</Link>
          <span aria-hidden="true">/</span><span>Le manifeste</span>
        </nav>

        <img src={photoAsset.url} alt="Une Parisienne coiffée de la casquette Les Parisii, adossée à un mur près de la Seine" className="aspect-[16/10] w-full object-cover md:aspect-[16/9]" />

        <div className="flex justify-center py-14">
          <img src={logoAsset.url} alt="Les Parisii" className="h-40 w-auto md:h-56" />
        </div>

        <header className="mx-auto max-w-3xl text-center">
          <h1 className="text-5xl leading-tight md:text-6xl">Le manifeste</h1>
          <p className="mt-6 text-2xl italic md:text-3xl">New York a sa casquette. Paris n’en avait pas.</p>
        </header>

        <section className="mx-auto max-w-2xl space-y-5 py-12 text-lg leading-relaxed">
          <p>Le « Paris » qu’on porte aujourd’hui se trouve à deux endroits : dans les boutiques de souvenirs et dans les vitrines des grandes maisons. D’un côté, la tour Eiffel imprimée et les « I love Paris ». De l’autre, des prix hors de portée. Entre les deux, il n’y avait rien pour ceux qui vivent la ville.</p>
          <p>Les Parisii viennent combler ce vide.</p>
          <p>Avant que Lutèce ne devienne Paris, un peuple gaulois vivait sur les bords de la Seine : les Parisii. C’est d’eux que la ville tient son nom. <em className="text-xl">Nous portons le leur.</em></p>
          <p>Notre signe tient en cinq lettres. P, A, R, I et S sont entrelacés en un seul monogramme, comme les rois de France marquaient leurs châteaux et les familles brodaient leur linge. Le point du I est la pointe de la tour Eiffel. Le reste, il faut savoir le lire.</p>
          <p className="border-l border-foreground pl-5 text-xl italic">C’est un code. Il y a ceux qui savent et ceux qui ne savent pas. Il y a ceux qui le portent et ceux qui ne le portent pas.</p>
          <p>Nous ne faisons pas de souvenirs ni de luxe. Nous faisons une casquette bien faite, à un prix juste. Elle est pour les Parisiens de naissance, pour ceux qui sont partis et pour ceux qui connaissent la ville mieux que ses cartes postales.</p>
          <p>Pas de slogan ni de promesse en l’air. Nous commençons par cent casquettes, et ceux qui les porteront seront les premiers.</p>
        </section>

        <section className="mx-auto max-w-3xl border-t border-border pt-12 text-center">
          <p className="text-4xl italic md:text-5xl">Paris a enfin son signe.</p>
          <Button asChild className="mt-10 h-auto rounded-none px-8 py-3 text-base shadow-none"><Link to="/la-casquette">Découvrir la casquette</Link></Button>
        </section>
      </main>
      <Footer />
    </div>
  );
}
