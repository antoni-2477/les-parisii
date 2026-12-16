import { useTranslation } from "react-i18next";
import { Header } from "@/components/home/Header";
import { Footer } from "@/components/home/Footer";
import { Breadcrumb } from "./Breadcrumb";

type Section = { heading: string; paragraphs: string[] };
export function LegalPage({ kind }: { kind: "terms" | "legal" | "privacy" }) {
  const { t } = useTranslation();
  const sections = t(`legalPages.${kind}.sections`, { returnObjects: true }) as Section[];
  return <div className="min-h-screen bg-background text-foreground">
    <Header />
    <main className="mx-auto max-w-7xl px-4 pb-16 md:px-6">
      <Breadcrumb label={t(`legalPages.${kind}.title`)} />
      <article className="mx-auto max-w-3xl">
        <h1 className="py-16 text-5xl md:py-24 md:text-7xl max-lg:text-balance">{t(`legalPages.${kind}.title`)}</h1>
        {sections.map((section, index) => <section key={section.heading} id={kind === "terms" && index === 6 ? "retractation" : undefined} className="scroll-mt-8 border-t border-border py-8">
          <h2 className="text-2xl md:text-3xl max-lg:text-balance">{section.heading}</h2>
          {section.paragraphs.map((paragraph, i) => <p key={i} className="mt-5 whitespace-pre-line break-words text-lg leading-relaxed max-lg:text-pretty">{paragraph.split(/(https:\/\/lovable\.dev\/privacy)/g).map((part, j) => part === "https://lovable.dev/privacy" ? <a key={j} href={part} className="underline" target="_blank" rel="noopener noreferrer">{part}</a> : part)}</p>)}
        </section>)}
      </article>
    </main>
    <Footer />
  </div>;
}
