import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { Logo } from "./Placeholder";
import { useAuth } from "@/components/auth/AuthProvider";
import { Button } from "@/components/ui/button";

const NAV = [
  { label: "La Casquette", to: "/la-casquette" },
  { label: "Les Parisii", to: "/les-parisii" },
  { label: "Manifeste", to: "/manifeste" },
] as const;

export function Header() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  return (
    <header className="mx-auto max-w-7xl px-4 pt-8 md:px-6 md:pt-10">
      <div className="flex items-end justify-between pb-5 md:grid md:grid-cols-[1fr_auto_1fr]">
        <a href="/" aria-label="Les Parisii — accueil">
          <Logo className="h-20 md:h-[120px]" />
        </a>
        <nav className="hidden gap-10 pb-1 md:flex md:justify-self-center" aria-label="Menu principal">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} className="text-sm font-medium uppercase hover:opacity-60">{n.label}</Link>
          ))}
        </nav>
        <div className="flex items-center gap-5 pb-1 md:justify-self-end">
          <button aria-label="Rechercher"><Search className="size-5" strokeWidth={1.25} /></button>
          <Button asChild variant="ghost" size="icon" title={user ? "Mon compte" : "Se connecter"}><Link aria-label={user ? "Mon compte" : "Se connecter"} to={user ? "/dashboard" : "/login"} search={{ redirect: "/dashboard" }}><User className="size-5" strokeWidth={1.25} /></Link></Button>
          <button aria-label="Panier"><ShoppingBag className="size-5" strokeWidth={1.25} /></button>
          <button aria-label="Menu" className="md:hidden" onClick={() => setOpen(!open)}>
            {open ? <X className="size-6" strokeWidth={1.25} /> : <Menu className="size-6" strokeWidth={1.25} />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="flex flex-col gap-4 border-t border-border py-5 md:hidden" aria-label="Menu mobile">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="text-base font-medium uppercase">{n.label}</Link>
          ))}
        </nav>
      )}
    </header>
  );
}
