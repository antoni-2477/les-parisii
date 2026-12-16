import { Trans, useTranslation } from "react-i18next";
import { Header } from "@/components/home/Header";
import { Footer } from "@/components/home/Footer";
import { Button } from "@/components/ui/button";
import { LLink } from "@/i18n/useLang";
import { Breadcrumb } from "./Breadcrumb";
import photoAsset from "@/assets/manifeste-femme-mur.jpg.asset.json";
import logoAsset from "@/assets/logo-parisii-2.png.asset.json";

export function ManifestoPage() {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="mx-auto max-w-7xl px-4 pb-16 md:px-6">
        <Breadcrumb label={t("manifesto.crumb")} />
        <img src={photoAsset.url} alt={t("manifesto.photoAlt")} className="aspect-[16/10] w-full object-cover md:aspect-[16/9]" />
        <div className="flex justify-center py-14">
          <img src={logoAsset.url} alt="Les Parisii" className="h-40 w-auto md:h-56" />
        </div>
        <header className="mx-auto max-w-3xl text-center">
          <h1 className="text-5xl leading-tight md:text-6xl max-lg:text-balance">{t("manifesto.title")}</h1>
          <p className="mt-6 text-2xl italic md:text-3xl max-lg:text-pretty">{t("manifesto.subtitle")}</p>
        </header>
        <section className="mx-auto max-w-2xl space-y-5 py-12 text-lg leading-relaxed">
          <p className="max-lg:text-pretty">{t("manifesto.p1")}</p>
          <p className="max-lg:text-pretty">{t("manifesto.p2")}</p>
          <p className="max-lg:text-pretty"><Trans i18nKey="manifesto.p3" components={{ em: <em className="text-xl" /> }} /></p>
          <p className="max-lg:text-pretty">{t("manifesto.p4")}</p>
          <p className="border-l border-foreground pl-5 text-xl italic max-lg:text-pretty">{t("manifesto.p5")}</p>
          <p className="max-lg:text-pretty">{t("manifesto.p6")}</p>
          <p className="max-lg:text-pretty">{t("manifesto.p7")}</p>
        </section>
        <section className="mx-auto max-w-3xl border-t border-border pt-12 text-center">
          <p className="text-4xl italic md:text-5xl max-lg:text-pretty">{t("manifesto.closing")}</p>
          <Button asChild className="mt-10 h-auto rounded-none px-8 py-3 text-base shadow-none"><LLink page="cap">{t("common.discoverCap")}</LLink></Button>
        </section>
      </main>
      <Footer />
    </div>
  );
}
