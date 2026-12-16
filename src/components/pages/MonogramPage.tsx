import { useTranslation } from "react-i18next";
import { Header } from "@/components/home/Header";
import { Footer } from "@/components/home/Footer";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { LLink } from "@/i18n/useLang";
import { Breadcrumb } from "./Breadcrumb";
import tableauAsset from "@/assets/tableau-monogramme.png.asset.json";

export function MonogramPage() {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="mx-auto max-w-7xl px-4 pb-16 md:px-6">
        <Breadcrumb label={t("monogram.crumb")} />
        <header className="mx-auto max-w-3xl py-8 text-center">
          <p className="caption mb-4 max-lg:text-pretty">{t("monogram.kicker")}</p>
          <h1 className="text-5xl leading-tight md:text-6xl max-lg:text-balance">{t("monogram.title")}</h1>
          <p className="mt-5 text-xl italic md:text-2xl max-lg:text-pretty">{t("monogram.subtitle")}</p>
        </header>
        <section className="mx-auto max-w-2xl space-y-5 py-8 text-lg leading-relaxed">
          <p className="max-lg:text-pretty">{t("monogram.p1")}</p>
          <p className="max-lg:text-pretty">{t("monogram.p2")}</p>
        </section>
        <Dialog>
          <DialogTrigger asChild>
            <button type="button" aria-label={t("monogram.zoom")} className="mx-auto block w-full max-w-3xl cursor-zoom-in border border-border bg-white p-6 md:p-10">
              <img src={tableauAsset.url} alt={t("monogram.tableAlt")} loading="lazy" className="w-full" />
            </button>
          </DialogTrigger>
          <DialogContent className="max-h-[95vh] max-w-4xl overflow-auto bg-white p-4">
            <DialogTitle className="sr-only">{t("monogram.tableTitle")}</DialogTitle>
            <img src={tableauAsset.url} alt={t("monogram.tableAlt2")} className="w-full" />
          </DialogContent>
        </Dialog>
        <section className="mx-auto max-w-3xl py-14 text-center">
          <blockquote className="text-3xl italic leading-snug md:text-4xl">{t("monogram.quote")}</blockquote>
          <Button asChild className="mt-10 h-auto rounded-none px-8 py-3 text-base shadow-none"><LLink page="cap">{t("common.discoverCap")}</LLink></Button>
        </section>
      </main>
      <Footer />
    </div>
  );
}
