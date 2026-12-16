import { Trans, useTranslation } from "react-i18next";
import { Header } from "@/components/home/Header";
import { Footer } from "@/components/home/Footer";
import { CONTACT_EMAIL } from "@/lib/product";
import { formatDelay, formatShippingPrice, shippingLabel, shippingOptions } from "@/lib/shipping";
import { useLang } from "@/i18n/useLang";
import { Breadcrumb } from "./Breadcrumb";

export function ShippingPage() {
  const { t } = useTranslation();
  const lang = useLang();
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="mx-auto max-w-7xl px-4 pb-16 md:px-6">
        <Breadcrumb label={t("shipping.crumb")} />
        <div className="mx-auto max-w-3xl">
          <section className="py-16 md:py-24">
            <h1 className="text-6xl md:text-8xl max-lg:text-balance">{t("shipping.title")}</h1>
          </section>
          <section aria-label={t("shipping.rates")} className="grid border-t border-border">
            {shippingOptions.map((o) => (
              <div key={o.id} className="border-b border-border py-8">
                <p className="text-xl md:text-2xl max-lg:text-pretty">{shippingLabel(o.id, lang)}{lang === "fr" ? " : " : ": "}{formatShippingPrice(o.amountCents, lang)}.</p>
                <p className="mt-2 text-muted-foreground max-lg:text-pretty">{formatDelay(o, lang)}.</p>
              </div>
            ))}
          </section>
          <section className="grid gap-6 py-16 text-lg leading-relaxed">
            <p className="max-lg:text-pretty max-lg:[&_br]:hidden"><Trans i18nKey="shipping.p1" /></p>
            <p className="max-lg:text-pretty">{t("shipping.p2")}</p>
          </section>
          <section className="border-t border-border py-12 text-lg leading-relaxed">
            <p className="max-lg:text-pretty max-lg:[&_br]:hidden"><Trans i18nKey="shipping.damaged" values={{ email: CONTACT_EMAIL }} components={{ mail: <a href={`mailto:${CONTACT_EMAIL}`} className="underline underline-offset-4" /> }} /></p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
