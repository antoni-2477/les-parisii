import { ChevronDown, ChevronRight, Instagram } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Logo } from "./Placeholder";
import { INSTAGRAM_URL } from "@/lib/product";

const COLS = [
  { title: "BESOIN D'AIDE ?", links: ["faq", "livraison", "retours", "suivre votre colis", "bonjour"] },
  { title: "Informations", links: ["cgv", "politique de confidentialité"] },
  { title: "Les Parisii", links: ["la marque", "nous rejoindre"] },
];

export function Footer() {
  return (
    <footer className="mx-auto mt-10 max-w-7xl border-t border-border px-4 pb-10 pt-12 md:px-6">
      <div className="grid gap-12 md:grid-cols-[1fr_1.4fr]">
        <div>
          <Logo className="h-20" />
          <h2 className="caption mt-8 text-sm">Newsletter</h2>
          <p className="mt-2 max-w-sm">
            Inscrivez-vous pour recevoir des informations sur nos collections, nos offres exclusives et nos événements.
          </p>
          <form className="mt-6 flex items-center gap-5" onSubmit={(e) => e.preventDefault()}>
            <label className="flex w-full max-w-xs items-center border border-foreground px-3 py-2">
              <span className="sr-only">Email</span>
              <input type="email" placeholder="Email" className="w-full bg-transparent outline-none placeholder:text-muted-foreground" />
              <ChevronRight className="size-5" strokeWidth={1.25} />
            </label>
            <button type="submit" className="whitespace-nowrap hover:opacity-60">S'abonner</button>
          </form>
        </div>
        <div>
          <div className="flex flex-wrap gap-x-16 gap-y-3 text-sm">
            <button className="flex items-center gap-2">
              <span aria-hidden className="flex h-3.5 w-5"><span className="flex-1 bg-flag-blue" /><span className="flex-1 bg-background ring-1 ring-border" /><span className="flex-1 bg-flag-red" /></span>
              pays : France <ChevronDown className="size-4" strokeWidth={1.25} />
            </button>
            <button className="flex items-center gap-2">
              langue : Français <ChevronDown className="size-4" strokeWidth={1.25} />
            </button>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-8 md:grid-cols-3">
            {COLS.map((c) => (
              <div key={c.title}>
                <h3 className="caption text-sm">{c.title}</h3>
                <ul className="mt-4 space-y-2">
                  {c.links.map((l) => (
                    <li key={l}>{l === "bonjour" ? <Link to="/bonjour" className="hover:opacity-60">bonjour</Link> : l === "livraison" ? <Link to="/livraison" className="hover:opacity-60">livraison</Link> : <a href="#" className="hover:opacity-60">{l}</a>}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-14 flex items-center justify-between text-sm">
        <div className="flex gap-6"><span>lesparisii.fr</span><span>© copyright 2026</span></div>
        <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="hover:opacity-60"><Instagram className="size-5" strokeWidth={1.5} /></a>
      </div>
    </footer>
  );
}
