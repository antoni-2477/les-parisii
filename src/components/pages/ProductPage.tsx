import { useTranslation } from "react-i18next";
import { RotateCcw, Truck } from "lucide-react";
import { Header } from "@/components/home/Header";
import { Footer } from "@/components/home/Footer";
import { ProductGallery } from "@/components/product/ProductGallery";
import { CapCheckout } from "@/components/product/CapCheckout";
import { PaymentTestModeBanner } from "@/components/PaymentTestModeBanner";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { capProduct } from "@/lib/product";
import { LLink } from "@/i18n/useLang";
import { Breadcrumb } from "./Breadcrumb";

export function ProductPage() {
  const { t } = useTranslation();
  const hours = { min: capProduct.dispatchMinHours, max: capProduct.dispatchMaxHours };
  return (
    <div className="min-h-screen bg-background text-foreground">
      <PaymentTestModeBanner />
      <Header />
      <main className="mx-auto max-w-7xl px-4 pb-14 md:px-6">
        <Breadcrumb label={t("nav.cap")} />
        <section className="grid items-start gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
          <ProductGallery />
          <div className="min-w-0 lg:pt-8">
            <p className="caption mb-4 max-lg:text-pretty">Les Parisii</p>
            <h1 className="text-4xl leading-tight md:text-5xl max-lg:text-balance">{t("product.name")}</h1>
            <p className="mt-1 text-lg max-lg:text-pretty">{t("product.subtitle")}</p>
            <p className="mt-4 text-2xl italic max-lg:text-pretty">{t("product.price", { price: capProduct.price })}</p>
            <p className="mt-2 text-sm text-muted-foreground max-lg:text-pretty"><LLink page="shipping" className="underline-offset-4 hover:text-foreground hover:underline">{t("product.freeRelay")}</LLink></p>
            <p className="mt-6 max-w-md text-base leading-relaxed max-lg:text-pretty">{t("product.pitch")}</p>
            <dl className="mt-7 grid grid-cols-[auto_1fr] gap-x-5 gap-y-3 border-y border-border py-5 text-sm">
              <dt className="text-muted-foreground">{t("product.color")}</dt><dd>{t("product.colorValue")}</dd>
              <dt className="text-muted-foreground">{t("product.size")}</dt><dd>{t("product.sizeValue")}</dd>
            </dl>
            <CapCheckout />
            <div className="my-7 grid gap-3 text-sm">
              <p className="flex items-center gap-3 max-lg:text-pretty"><Truck className="size-4 shrink-0" strokeWidth={1.25} />{t("product.dispatch", hours)}</p>
              <p className="flex items-center gap-3 max-lg:text-pretty"><RotateCcw className="size-4 shrink-0" strokeWidth={1.25} />{t("product.returns", { days: capProduct.returnDays })}</p>
            </div>
            <Accordion type="multiple" defaultValue={["description"]} className="border-t border-border">
              <AccordionItem value="description">
                <AccordionTrigger className="font-caption text-base uppercase">{t("product.descTitle")}</AccordionTrigger>
                <AccordionContent className="leading-relaxed text-muted-foreground">{t("product.desc")}</AccordionContent>
              </AccordionItem>
              <AccordionItem value="materials">
                <AccordionTrigger className="font-caption text-base uppercase">{t("product.materialsTitle")}</AccordionTrigger>
                <AccordionContent className="leading-relaxed text-muted-foreground"><p className="max-lg:text-pretty">{t("product.cotton", { pct: capProduct.cottonPercent })}</p><p className="mt-2 max-lg:text-pretty">{t("product.care")}</p></AccordionContent>
              </AccordionItem>
              <AccordionItem value="delivery">
                <AccordionTrigger className="font-caption text-base uppercase">{t("product.deliveryTitle")}</AccordionTrigger>
                <AccordionContent className="leading-relaxed text-muted-foreground"><p className="max-lg:text-pretty">{t("product.deliveryText", hours)}</p><p className="mt-2 max-lg:text-pretty">{t("product.returnsText", { days: capProduct.returnDays })}</p></AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
