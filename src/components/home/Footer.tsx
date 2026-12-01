import { ChevronDown, ChevronRight, Instagram } from "lucide-react";
import { Logo } from "./Placeholder";
import { INSTAGRAM_URL } from "@/lib/product";
import { useTranslation } from "react-i18next";
import { LLink } from "@/i18n/useLang";
import type { PageKey } from "@/i18n/routes";
import { LanguageSwitcher } from "./LanguageSwitcher";

const COLS: { title: string; links: string[] }[] = [
  { title: "help", links: ["faq", "shipping", "returns", "track", "hello"] },
  { title: "info", links: ["terms", "privacy"] },
  { title: "brand", links: ["brand", "join"] },
];
const LINKED: Record<string, PageKey> = { shipping: "shipping", hello: "hello" };

export function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="mx-auto mt-10 max-w-7xl border-t border-border px-4 pb-10 pt-12 md:px-6">
      <div className="grid gap-12 md:grid-cols-[1fr_1.4fr]">
        <div>
          <Logo className="h-20" />
          <h2 className="caption mt-8 text-sm">{t("footer.newsletter")}</h2>
          <p className="mt-2 max-w-sm">
            {t("footer.newsletterText")}
          </p>
          <form className="mt-6 flex items-center gap-5" onSubmit={(e) => e.preventDefault()}>
            <label className="flex w-full max-w-xs items-center border border-foreground px-3 py-2">
              <span className="sr-only">{t("footer.email")}</span>
              <input type="email" placeholder={t("footer.email")} className="w-full bg-transparent outline-none placeholder:text-muted-foreground" />
              <ChevronRight className="size-5" strokeWidth={1.25} />
            </label>
            <button type="submit" className="whitespace-nowrap hover:opacity-60">{t("footer.subscribe")}</button>
          </form>
        </div>
        <div>
          <div className="flex flex-wrap gap-x-16 gap-y-3 text-sm">
            <button className="flex items-center gap-2">
              <span aria-hidden className="flex h-3.5 w-5"><span className="flex-1 bg-flag-blue" /><span className="flex-1 bg-background ring-1 ring-border" /><span className="flex-1 bg-flag-red" /></span>
              {t("footer.country")} <ChevronDown className="size-4" strokeWidth={1.25} />
            </button>
            <span className="flex items-center gap-3">{t("footer.language")} <LanguageSwitcher /></span>
          </div>
          <div className="mt-10 grid grid-cols-2 gap-8 md:grid-cols-3">
            {COLS.map((c) => (
              <div key={c.title}>
                <h3 className="caption text-sm">{t(`footer.${c.title}`)}</h3>
                <ul className="mt-4 space-y-2">
                  {c.links.map((l) => (
                    <li key={l}>{LINKED[l] ? <LLink page={LINKED[l]!} className="hover:opacity-60">{t(`footer.links.${l}`)}</LLink> : <a href="#" className="hover:opacity-60">{t(`footer.links.${l}`)}</a>}</li>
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
