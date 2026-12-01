import { Link, useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { langFromPath, pagePath, type Lang, type PageKey } from "./routes";

export function useLang(): Lang {
  return useRouterState({ select: (s) => langFromPath(s.location.pathname) });
}

/** Link to a public page in the current language. */
export function LLink({ page, className, children, onClick }: { page: PageKey; className?: string; children?: ReactNode; onClick?: () => void }) {
  const lang = useLang();
  return <Link to={pagePath(page, lang)} className={className} onClick={onClick}>{children}</Link>;
}
