import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Header } from "@/components/home/Header";
import { Footer } from "@/components/home/Footer";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import tableauAsset from "@/assets/tableau-monogramme.png.asset.json";

export const Route = createFileRoute("/paris-en-cinq-lettres")({ staticData: { sitemap: true },
  head: () => ({ meta: [
    { title: "Paris en cinq lettres — Le monogramme Les Parisii" },
    { name: "description", content: "Les cinq lettres de PARIS réunies en un seul signe : l'histoire du monogramme Les Parisii." },
    { property: "og:title", content: "Le monogramme Les Parisii" },
    { property: "og:description", content: "Les cinq lettres de PARIS réunies en un seul signe." },
    { property: "og:type", content: "article" },
  ] }),
  component: MonogrammePage,
});

function MonogrammePage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="mx-auto max-w-7xl px-4 pb-16 md:px-6">
        <nav aria-label="Fil d’Ariane" className="flex items-center gap-3 border-t border-border py-5 text-sm text-muted-foreground">
          <Link to="/" className="flex items-center gap-2 hover:text-foreground"><ArrowLeft className="size-4" strokeWidth={1.25} />Accueil</Link>
          <span aria-hidden="true">/</span><span>Paris en cinq lettres</span>
        </nav>

        <header className="mx-auto max-w-3xl py-8 text-center">
          <p className="caption mb-4">Le monogramme</p>
          <h1 className="text-5xl leading-tight md:text-6xl">Le monogramme Les Parisii</h1>
          <p className="mt-5 text-xl italic md:text-2xl">Paris en cinq lettres.</p>
        </header>

        <section className="mx-auto max-w-2xl space-y-5 py-8 text-lg leading-relaxed">
          <p>En France, entrelacer des lettres est une vieille tradition. Charlemagne signait d’un monogramme et Louis XIV a fait des deux L couronnés son emblème. Le chiffre d’Henri II, à Fontainebleau, se lit encore de deux façons. Le nôtre reprend cet héritage, pour une ville cette fois.</p>
          <p>Les cinq lettres de PARIS y sont réunies en un seul signe. Le I sert de colonne, le R et le P partagent la même boucle, le A s’ouvre en arche et le S se cache à revers dans les courbes. Le point du I est la pointe de la tour Eiffel.</p>
        </section>

        <Dialog>
          <DialogTrigger asChild>
            <button type="button" aria-label="Agrandir le tableau du monogramme" className="mx-auto block w-full max-w-3xl cursor-zoom-in border border-border bg-white p-6 md:p-10">
              <img src={tableauAsset.url} alt="Construction du monogramme : les lettres P, A, R, I, S réunies en un seul signe" loading="lazy" className="w-full" />
            </button>
          </DialogTrigger>
          <DialogContent className="max-h-[95vh] max-w-4xl overflow-auto bg-white p-4">
            <DialogTitle className="sr-only">Tableau du monogramme</DialogTitle>
            <img src={tableauAsset.url} alt="Construction du monogramme Les Parisii" className="w-full" />
          </DialogContent>
        </Dialog>

        <section className="mx-auto max-w-3xl py-14 text-center">
          <blockquote className="text-3xl italic leading-snug md:text-4xl">C’est un code : il y a ceux qui savent et ceux qui ne savent pas. Il y a aussi ceux qui le portent et ceux qui ne le portent pas.</blockquote>
          <Button asChild className="mt-10 h-auto rounded-none px-8 py-3 text-base shadow-none"><Link to="/la-casquette">Découvrir la casquette</Link></Button>
        </section>
      </main>
      <Footer />
    </div>
  );
}
