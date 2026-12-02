import { Link, useRouterState } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { LANGS, langFromPath, switchPath, type Lang } from "@/i18n/routes";

export const LANG_STORAGE_KEY = "lang";

/** Discreet "FR / EN" switcher; the active language is bold. */
export function LanguageSwitcher({ className = "", size = "xs" }: { className?: string; size?: "xs" | "sm" }) {
  const { t } = useTranslation();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const current = langFromPath(pathname);
  const remember = (l: Lang) => { try { localStorage.setItem(LANG_STORAGE_KEY, l); } catch { /* storage blocked */ } };
  return (
    <nav aria-label={t("nav.language")} className={`flex items-center gap-1.5 uppercase tracking-wider ${size === "sm" ? "text-[15.4px] leading-5" : "text-xs"} ${className}`}>
      {LANGS.map((l, i) => (
        <span key={l} className="flex items-center gap-1.5">
          {i > 0 && <span aria-hidden="true" className="text-muted-foreground">/</span>}
          <Link to={switchPath(pathname, l)} hrefLang={l} lang={l} onClick={() => remember(l)} aria-current={l === current ? "true" : undefined}
            className={l === current ? "font-bold" : "text-muted-foreground hover:text-foreground"}>{l.toUpperCase()}</Link>
        </span>
      ))}
    </nav>
  );
}
