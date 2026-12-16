import { Trans, useTranslation } from "react-i18next";
import { Header } from "@/components/home/Header";
import { Footer } from "@/components/home/Footer";
import { Button } from "@/components/ui/button";
import { LLink } from "@/i18n/useLang";
import { Breadcrumb } from "./Breadcrumb";
import carteAsset from "@/assets/cathedrale-notre-dame.jpg.asset.json";
import pieceAsset from "@/assets/piece-or-parisii.png.asset.json";
import pilierAsset from "@/assets/pilier-des-nautes.png.asset.json";

const sup = { sup: <sup /> };

export function ParisiiPage() {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="mx-auto max-w-7xl px-4 pb-16 md:px-6">
        <Breadcrumb label={t("parisii.crumb")} />
        <header className="mx-auto max-w-3xl py-8 text-center">
          <p className="caption mb-4 max-lg:text-pretty">{t("parisii.kicker")}</p>
          <h1 className="text-5xl leading-tight md:text-6xl max-lg:text-balance">{t("parisii.title")}</h1>
          <p className="mt-5 text-xl italic md:text-2xl max-lg:text-pretty">{t("parisii.subtitle")}</p>
        </header>
        <img src={carteAsset.url} alt={t("parisii.mapAlt")} className="aspect-[16/7] w-full object-cover" />
        <section className="mx-auto max-w-2xl space-y-5 py-12 text-lg leading-relaxed">
          <p className="max-lg:text-pretty"><Trans i18nKey="parisii.p1" components={sup} /></p>
          <p className="max-lg:text-pretty">{t("parisii.p2")}</p>
        </section>
        <section className="grid items-center gap-8 border-t border-border py-12 md:grid-cols-2 md:gap-14">
          <img src={pieceAsset.url} alt={t("parisii.coinAlt")} loading="lazy" className="mx-auto w-full max-w-md md:order-2" />
          <div className="md:order-1 md:pl-8">
            <h2 className="text-4xl max-lg:text-balance">{t("parisii.goldTitle")}</h2>
            <p className="mt-5 max-w-md text-lg leading-relaxed max-lg:text-pretty">{t("parisii.gold")}</p>
          </div>
        </section>
        <section className="grid items-center gap-8 border-t border-border py-12 md:grid-cols-2 md:gap-14">
          <img src={pilierAsset.url} alt={t("parisii.pillarAlt")} loading="lazy" className="mx-auto w-full max-w-sm" />
          <div className="md:pr-8">
            <h2 className="text-4xl max-lg:text-balance">{t("parisii.pillarTitle")}</h2>
            <p className="mt-5 max-w-md text-lg leading-relaxed max-lg:text-pretty">{t("parisii.pillar")}</p>
          </div>
        </section>
        <section className="mx-auto max-w-3xl border-t border-border py-14 text-center">
          <h2 className="text-4xl max-lg:text-balance">{t("parisii.lutetiaTitle")}</h2>
          <p className="mt-5 text-lg leading-relaxed max-lg:text-pretty"><Trans i18nKey="parisii.lutetia" components={sup} /></p>
          <blockquote className="mt-10 text-3xl italic leading-snug md:text-4xl">{t("parisii.quote")}</blockquote>
          <Button asChild className="mt-10 h-auto rounded-none px-8 py-3 text-base shadow-none"><LLink page="cap">{t("common.discoverCap")}</LLink></Button>
        </section>
      </main>
      <Footer />
    </div>
  );
}
