import { Trans, useTranslation } from "react-i18next";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Footer } from "@/components/home/Footer";
import { Header } from "@/components/home/Header";
import { LLink } from "@/i18n/useLang";
import type { PageKey } from "@/i18n/routes";
import heroAsset from "@/assets/hero-sami-maelle-ligne7.jpg.asset.json";
import dessinAsset from "@/assets/card-dessin-monogramme.jpg.asset.json";
import toitsAsset from "@/assets/card-toits-paris.jpg.asset.json";
import serieAsset from "@/assets/card-numero-serie.jpg.asset.json";
import duoAsset from "@/assets/gallery-maelle-emma.jpg.asset.json";
import feteAsset from "@/assets/gallery-fete-mansart.jpg.asset.json";
import veloAsset from "@/assets/gallery-karim-velo.jpg.asset.json";
import capAsset from "@/assets/cap-navy-b.png.asset.json";

const btnDark = "inline-block bg-primary px-8 py-2 text-primary-foreground transition-opacity hover:opacity-80";
const gallerySrc = [duoAsset.url, feteAsset.url, veloAsset.url];
const cardMedia: { src: string; page?: PageKey }[] = [
  { src: toitsAsset.url, page: "parisii" },
  { src: dessinAsset.url, page: "monogram" },
  { src: serieAsset.url, page: "cap" },
];

export function HomePage() {
  const { t } = useTranslation();
  const captions = t("home.gallery", { returnObjects: true }) as string[];
  const cards = t("home.cards", { returnObjects: true }) as { t: string; d: string; img: string; overlayTitle?: string; overlayText?: string }[];
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="mx-auto max-w-7xl px-4 md:px-6">
        <section className="relative grid min-h-[480px] overflow-hidden bg-hero-overlay text-primary-foreground md:grid-cols-2">
          <img src={heroAsset.url} alt={t("home.heroAlt")} className="absolute inset-0 h-full w-full object-cover object-right" />
          <div className="relative z-10 flex flex-col justify-center gap-6 bg-hero-overlay/60 p-8 md:bg-transparent md:p-14">
            <h1 className="text-5xl leading-[1.05] md:text-6xl max-lg:text-balance">{t("home.hero1")}<br /><span className="hidden lg:inline">{"\u00a0 \u00a0 \u00a0 \u00a0 \u00a0"}</span>{t("home.hero2")}</h1>
            <p className="text-lg italic md:text-xl max-lg:text-pretty max-lg:[&_br]:hidden"><Trans i18nKey="home.heroText" /></p>
            <Button asChild className="h-auto w-fit rounded-none bg-primary-foreground px-8 py-3 font-medium uppercase text-primary shadow-none hover:bg-primary-foreground/85">
              <LLink page="cap">{t("home.order")}</LLink>
            </Button>
            <p className="caption mt-6 max-lg:text-pretty">{t("home.heroCaption")}</p>
          </div>
        </section>

        <section className="grid gap-8 py-4 md:grid-cols-[1.15fr_1fr] md:gap-0">
          <div className="flex items-center justify-center md:border-r md:border-border md:pr-6">
            <img src={capAsset.url} alt={t("home.capAlt")} className="w-full max-w-[540px] object-contain" />
          </div>
          <div className="flex flex-col justify-center gap-4 border-t border-border pt-8 md:border-t-0 md:pl-14 md:pt-0">
            <div><h2 className="text-5xl max-lg:text-balance">{t("product.name")}</h2><p className="mt-2 text-lg max-lg:text-pretty">{t("product.subtitle")}</p></div>
            <p className="max-w-md max-lg:text-pretty">{t("home.capText")}</p>
            <p className="text-2xl italic max-lg:text-pretty">{t("home.price")}</p>
            <Button asChild className="h-auto w-fit rounded-none px-8 py-2 text-base shadow-none"><LLink page="cap">{t("home.seeProduct")}</LLink></Button>
          </div>
        </section>

        <section className="grid gap-6 pb-8 md:grid-cols-3 md:gap-4">
          {gallerySrc.map((src, i) => (
            <figure key={src}>
              <img src={src} alt={captions[i] ?? ""} loading="lazy" className="aspect-[16/10] w-full object-cover" />
              <figcaption className="caption mt-2">{captions[i]}</figcaption>
            </figure>
          ))}
        </section>

        <section className="grid gap-6 border-y border-border py-8 md:grid-cols-[1.2fr_1fr] md:gap-0">
          <blockquote className="text-2xl italic leading-snug md:border-r md:border-border md:px-8 md:text-3xl max-lg:[&_br]:hidden"><Trans i18nKey="home.quote" /></blockquote>
          <div className="flex flex-col justify-center gap-3 md:pl-12">
            <p className="max-lg:text-pretty max-lg:[&_br]:hidden"><Trans i18nKey="home.community" /></p>
            <LLink page="manifesto" className={`${btnDark} w-fit`}>{t("home.readManifesto")}</LLink>
          </div>
        </section>

        <section className="py-8">
          <h2 className="mb-6 text-5xl md:px-8 max-lg:text-balance">Les Parisii</h2>
          <div className="grid gap-8 md:grid-cols-3 md:gap-5">
            {cardMedia.map((m, i) => {
              const c = cards[i];
              if (!c) return null;
              const inner = (
                <>
                  <div className="relative aspect-[16/9] w-full overflow-hidden">
                    <img src={m.src} alt={c.img} loading="lazy" className="h-full w-full object-cover" />
                    {c.overlayTitle && (
                      <span className="absolute inset-y-0 left-0 flex w-[55%] flex-col justify-center gap-1 px-4 text-background md:px-5">
                        <span className="font-serif text-3xl leading-none lg:text-4xl">{c.overlayTitle}</span>
                        <span className="font-serif text-sm leading-tight lg:text-base">{c.overlayText}</span>
                        <span className="mt-3 w-fit bg-primary-foreground px-3 py-1.5 text-[0.65rem] font-medium uppercase text-primary transition-colors group-hover:bg-primary-foreground/85 lg:px-4 lg:text-xs">{t("home.order")}</span>
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3 text-2xl max-lg:text-balance">{c.t}</h3>
                  <p className="mt-1 max-w-xs max-lg:text-pretty">{c.d} <ArrowRight className="inline size-4 transition-transform group-hover:translate-x-1" strokeWidth={1.5} /></p>
                </>
              );
              return m.page ? <LLink key={c.t} page={m.page} className="group block">{inner}</LLink> : <div key={c.t} className="group block">{inner}</div>;
            })}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
