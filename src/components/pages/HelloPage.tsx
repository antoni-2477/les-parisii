import { Trans, useTranslation } from "react-i18next";
import { Header } from "@/components/home/Header";
import { Footer } from "@/components/home/Footer";
import { ContactForm } from "@/components/contact/ContactForm";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { capProduct, CONTACT_EMAIL, INSTAGRAM_URL } from "@/lib/product";
import { LLink } from "@/i18n/useLang";
import { Breadcrumb } from "./Breadcrumb";

const trigger = "font-caption text-base uppercase";
const content = "leading-relaxed text-muted-foreground";

export function HelloPage() {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="mx-auto max-w-7xl px-4 pb-16 md:px-6">
        <Breadcrumb label={t("hello.crumb")} />
        <div className="mx-auto max-w-2xl">
          <section className="py-16 md:py-24">
            <h1 className="text-6xl md:text-8xl max-lg:text-balance">{t("hello.title")}</h1>
            <p className="mt-8 whitespace-pre-line text-lg leading-relaxed md:-mr-24 md:text-xl lg:-mr-40 max-lg:text-pretty">{t("hello.intro")}</p>
          </section>
          <section aria-labelledby="faq" className="pb-20">
            <h2 id="faq" className="caption mb-4 max-lg:text-balance">{t("hello.faq")}</h2>
            <Accordion type="single" collapsible className="border-t border-border">
              <AccordionItem value="commande"><AccordionTrigger className={trigger}>{t("hello.qOrder")}</AccordionTrigger>
                <AccordionContent className={content}>{t("hello.aOrder", { min: capProduct.dispatchMinHours, max: capProduct.dispatchMaxHours })}</AccordionContent></AccordionItem>
              <AccordionItem value="taille"><AccordionTrigger className={trigger}>{t("hello.qSize")}</AccordionTrigger>
                <AccordionContent className={content}>{t("hello.aSize")}</AccordionContent></AccordionItem>
              <AccordionItem value="retours"><AccordionTrigger className={trigger}>{t("hello.qReturns")}</AccordionTrigger>
                <AccordionContent className={content}>{t("hello.aReturns", { days: capProduct.returnDays })}</AccordionContent></AccordionItem>
              <AccordionItem value="series"><AccordionTrigger className={trigger}>{t("hello.qSeries")}</AccordionTrigger>
                <AccordionContent className={content}><Trans i18nKey="hello.aSeries" components={{ link: <LLink page="cap" className="text-foreground underline" /> }} /></AccordionContent></AccordionItem>
            </Accordion>
          </section>
          <section aria-labelledby="ecrire" className="pb-24">
            <h2 id="ecrire" className="caption mb-8 max-lg:text-balance">{t("hello.write")}</h2>
            <ContactForm />
          </section>
          <section className="grid gap-3 border-t border-border py-12 text-sm">
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-2xl underline-offset-4 hover:underline">{CONTACT_EMAIL}</a>
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="hover:opacity-60">Instagram · @lesparisii</a>
            <p className="text-muted-foreground max-lg:text-pretty">{t("hello.press")}</p>
            <p className="mt-4 flex gap-6 text-muted-foreground max-lg:text-pretty">
              <span aria-disabled="true" className="opacity-50">{t("hello.legal")}</span>
              <span aria-disabled="true" className="opacity-50">{t("hello.terms")}</span>
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
