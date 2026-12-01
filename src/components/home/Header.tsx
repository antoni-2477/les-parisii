import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { Logo } from "./Placeholder";
import { useAuth } from "@/components/auth/AuthProvider";
import { Button } from "@/components/ui/button";

type SubItem = { label: string; to?: "/les-parisii" | "/paris-en-cinq-lettres" };
const NAV: { label: string; to?: "/la-casquette" | "/les-parisii" | "/manifeste" | "/bonjour"; children?: SubItem[] }[] = [
  { label: "La Casquette", to: "/la-casquette" },
  {
    label: "Les Parisii",
    to: "/les-parisii",
    children: [
      { label: "Histoire", to: "/les-parisii" },
      { label: "Monogramme", to: "/paris-en-cinq-lettres" },
      { label: "Esprit" },
    ],
  },
  { label: "Manifeste", to: "/manifeste" },
  { label: "Bonjour", to: "/bonjour" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  return (
    <header className="mx-auto max-w-7xl px-4 pt-8 md:px-6 md:pt-10">
      <div className="flex items-end justify-between pb-5 md:grid md:grid-cols-[1fr_auto_1fr]">
        <a href="/" aria-label="Les Parisii — accueil">
          <Logo className="h-20 md:h-[120px]" />
        </a>
        <nav className="hidden items-baseline gap-10 pb-1 text-sm leading-5 md:flex md:justify-self-center" aria-label="Menu principal">
          {NAV.map((n) =>
            n.children && n.to ? (
              <div key={n.label} className="group relative leading-5">
                <Link to={n.to} aria-haspopup="true" className="block text-sm font-medium uppercase leading-5 hover:opacity-60">{n.label}</Link>
                <div className="invisible absolute left-1/2 top-full z-50 -translate-x-1/2 pt-3 opacity-0 transition-opacity group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                  <ul className="min-w-44 border border-border bg-background py-2" aria-label={n.label}>
                    {n.children.map((c) => (
                      <li key={c.label}>
                        {c.to ? (
                          <Link to={c.to} className="block px-5 py-2 text-xs font-medium uppercase tracking-wider hover:bg-foreground/5">{c.label}</Link>
                        ) : (
                          <span aria-disabled="true" className="block cursor-default px-5 py-2 text-xs font-medium uppercase tracking-wider opacity-40">{c.label}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : n.to ? (
              <Link key={n.label} to={n.to} className="block text-sm font-medium uppercase leading-5 hover:opacity-60">{n.label}</Link>
            ) : (
              <span key={n.label} aria-disabled="true" className="block cursor-default text-sm font-medium uppercase leading-5 opacity-40">{n.label}</span>
            ),
          )}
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
            <div key={n.label} className="flex flex-col gap-3">
              {n.to ? (
                <Link to={n.to} onClick={() => setOpen(false)} className="text-base font-medium uppercase">{n.label}</Link>
              ) : (
                <span aria-disabled="true" className="text-base font-medium uppercase opacity-40">{n.label}</span>
              )}
              {n.children?.map((c) =>
                c.to ? (
                  <Link key={c.label} to={c.to} onClick={() => setOpen(false)} className="pl-4 text-sm uppercase">{c.label}</Link>
                ) : (
                  <span key={c.label} aria-disabled="true" className="pl-4 text-sm uppercase opacity-40">{c.label}</span>
                ),
              )}
            </div>
          ))}
        </nav>
      )}
    </header>
  );
}
