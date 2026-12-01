import { ArrowLeft } from "lucide-react";
import { useTranslation } from "react-i18next";
import { LLink } from "@/i18n/useLang";

export function Breadcrumb({ label }: { label: string }) {
  const { t } = useTranslation();
  return (
    <nav aria-label={t("nav.breadcrumb")} className="flex items-center gap-3 border-t border-border py-5 text-sm text-muted-foreground">
      <LLink page="home" className="flex items-center gap-2 hover:text-foreground"><ArrowLeft className="size-4" strokeWidth={1.25} />{t("nav.home")}</LLink>
      <span aria-hidden="true">/</span><span>{label}</span>
    </nav>
  );
}
