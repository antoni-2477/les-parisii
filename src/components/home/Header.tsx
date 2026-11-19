import { useState } from "react";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { Monogram } from "./Placeholder";

const NAV = ["La Casquette", "E-Boutique", "Les Parisii", "Manifeste"];

export function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="mx-auto max-w-7xl px-4 pt-6 md:px-6">
      <div className="flex items-end justify-between pb-3">
        <a href="/" className="flex flex-col items-center" aria-label="Les Parisii — accueil">
          <Monogram className="text-5xl md:text-6xl" />
          <span className="caption mt-1 text-sm">Les Parisii</span>
        </a>
        <nav className="hidden gap-8 pb-1 md:flex" aria-label="Menu principal">
          {NAV.map((n) => (
            <a key={n} href="#" className="text-sm font-medium uppercase tracking-tight hover:opacity-60">
              {n}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-5 pb-1">
          <button aria-label="Rechercher"><Search className="size-5" strokeWidth={1.25} /></button>
          <button aria-label="Compte" className="hidden sm:block"><User className="size-5" strokeWidth={1.25} /></button>
          <button aria-label="Panier"><ShoppingBag className="size-5" strokeWidth={1.25} /></button>
          <button aria-label="Menu" className="md:hidden" onClick={() => setOpen(!open)}>
            {open ? <X className="size-6" strokeWidth={1.25} /> : <Menu className="size-6" strokeWidth={1.25} />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="flex flex-col gap-4 border-t border-border py-5 md:hidden" aria-label="Menu mobile">
          {NAV.map((n) => (
            <a key={n} href="#" className="text-base font-medium uppercase">{n}</a>
          ))}
        </nav>
      )}
    </header>
  );
}
