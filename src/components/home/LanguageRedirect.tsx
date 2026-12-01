import { useEffect } from "react";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { detectLang, langFromPath, pageFromPath, switchPath } from "@/i18n/routes";
import { LANG_STORAGE_KEY } from "./LanguageSwitcher";

/** Once per page load: send the visitor to their remembered (or browser) language. */
export function LanguageRedirect() {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  useEffect(() => {
    if (!pageFromPath(pathname)) return; // dashboard, login… stay as they are
    let stored: string | null = null;
    try { stored = localStorage.getItem(LANG_STORAGE_KEY); } catch { /* storage blocked */ }
    const wanted = detectLang(stored, navigator.languages?.length ? navigator.languages : [navigator.language]);
    try { if (!stored) localStorage.setItem(LANG_STORAGE_KEY, wanted); } catch { /* storage blocked */ }
    if (wanted !== langFromPath(pathname)) void navigate({ to: switchPath(pathname, wanted), search: true, replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
