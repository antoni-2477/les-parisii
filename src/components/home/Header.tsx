import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { Logo } from "./Placeholder";
import { useAuth } from "@/components/auth/AuthProvider";
import { useTranslation } from "react-i18next";
import { useLang } from "@/i18n/useLang";
import { pagePath, type PageKey, type PagePath } from "@/i18n/routes";
import { LanguageSwitcher } from "./LanguageSwitcher";

type SubItem = { key: string; page?: PageKey };
const NAV_DEF: { key: string; page?: PageKey; children?: SubItem[] }[] = [
  { key: "cap", page: "cap" },
  { key: "parisii", page: "parisii", children: [{ key: "history", page: "parisii" }, { key: "monogram", page: "monogram" }, { key: "spirit", page: "cap" }] },
  { key: "manifesto", page: "manifesto" },
  { key: "hello", page: "hello" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [submenuClosed, setSubmenuClosed] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const { user } = useAuth();
  const { t } = useTranslation();
  const lang = useLang();
  const to = (p?: PageKey): PagePath | undefined => (p ? pagePath(p, lang) : undefined);
  const NAV = NAV_DEF.map((n) => ({ label: t(`nav.${n.key}`), to: to(n.page), children: n.children?.map((c) => ({ label: t(`nav.${c.key}`), to: to(c.page) })) }));
  return (
    <header data-interactive={ready ? "true" : "false"} className="mx-auto max-w-7xl px-4 pt-8 md:px-6 md:pt-10">
      <div className="flex items-end justify-between pb-5 md:grid md:grid-cols-[1fr_auto_1fr]">
        <Link to={pagePath("home", lang)} aria-label={t("nav.homeLabel")}>
          <Logo className="h-20 md:h-[120px]" />
        </Link>
        <nav className="hidden items-baseline gap-10 pb-1 text-sm leading-5 md:flex md:justify-self-center" aria-label={t("nav.main")}>
          {NAV.map((n) =>
            n.children && n.to ? (
              <div key={n.label} className="group relative leading-5" onMouseEnter={() => setSubmenuClosed(false)} onFocusCapture={() => setSubmenuClosed(false)} onKeyDown={(e) => {
                if (e.key === "Escape") { e.preventDefault(); e.currentTarget.querySelector("a")?.focus(); setSubmenuClosed(true); }
              }}>
                <Link to={n.to} aria-haspopup="true" className="block text-sm font-medium uppercase leading-5 hover:opacity-60">{n.label}</Link>
                <div hidden={submenuClosed} className="invisible absolute left-1/2 top-full z-50 -translate-x-1/2 pt-3 opacity-0 transition-opacity group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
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
        <div className="flex h-5 items-center gap-5 pb-1 leading-5 box-content md:justify-self-end">
          <LanguageSwitcher size="sm" />
          <button aria-label={t("nav.search")} className="flex h-5 items-center"><Search className="size-[22px]" strokeWidth={1.25} /></button>
          <Link className="flex h-5 items-center hover:opacity-60" title={user ? t("nav.account") : t("nav.signIn")} aria-label={user ? t("nav.account") : t("nav.signIn")} to={user ? "/dashboard" : "/login"} search={{ redirect: "/dashboard" }}><User className="size-[22px]" strokeWidth={1.25} /></Link>
          <button aria-label={t("nav.bag")} className="flex h-5 items-center"><ShoppingBag className="size-[22px]" strokeWidth={1.25} /></button>
          <button ref={menuButton} aria-expanded={open} aria-controls="mobile-navigation" aria-label={t("nav.menu")} className="flex h-5 items-center md:hidden" onClick={() => setOpen(!open)}>
            {open ? <X className="size-6" strokeWidth={1.25} /> : <Menu className="size-6" strokeWidth={1.25} />}
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-navigation" onKeyDown={(e) => { if (e.key === "Escape") { setOpen(false); menuButton.current?.focus(); } }} className="flex flex-col gap-4 border-t border-border py-5 md:hidden" aria-label={t("nav.mobile")}>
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
