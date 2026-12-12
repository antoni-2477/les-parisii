import { useQuery } from "@tanstack/react-query";
import { useSearch } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { CheckCircle2 } from "lucide-react";
import { Header } from "@/components/home/Header";
import { Footer } from "@/components/home/Footer";
import { capProduct } from "@/lib/product";
import { getStripeEnvironment } from "@/lib/stripe";
import { getOrderSummary } from "@/utils/payments.functions";
import { LLink, useLang } from "@/i18n/useLang";

export function ConfirmationPage() {
  const { t } = useTranslation();
  const lang = useLang();
  const search = useSearch({ strict: false }) as { session_id?: string };
  const session_id = search.session_id;
  const q = useQuery({
    queryKey: ["order", session_id, lang],
    enabled: !!session_id,
    queryFn: async () => {
      const r = await getOrderSummary({ data: { sessionId: session_id!, environment: getStripeEnvironment(), locale: lang } });
      if ("error" in r) throw new Error(r.error);
      return r;
    },
  });
  const o = q.data;
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="mx-auto max-w-2xl border-t border-border px-4 py-14 md:px-6">
        {!session_id || q.isError ? (
          <><h1 className="text-4xl">{t("confirmation.notFound")}</h1><p className="mt-4 text-muted-foreground">{q.isError && q.error instanceof Error && q.error.message ? q.error.message : t("confirmation.notFoundText")}</p></>
        ) : !o ? (
          <p className="text-muted-foreground">{t("confirmation.loading")}</p>
        ) : (
          <>
            <CheckCircle2 className="size-8" strokeWidth={1.25} />
            <h1 className="mt-4 text-4xl md:text-5xl">{o.paid ? t("confirmation.thanks") : t("confirmation.pending")}</h1>
            <p className="mt-4 text-lg italic">{o.paid ? t("confirmation.thanksText") : t("confirmation.pendingText")}</p>
            <dl className="mt-10 grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 border-y border-border py-6 text-sm">
              <dt className="text-muted-foreground">{t("confirmation.product")}</dt><dd>{t("product.name")}</dd>
              <dt className="text-muted-foreground">{t("confirmation.quantity")}</dt><dd>{o.quantity}</dd>
              <dt className="text-muted-foreground">{t("confirmation.total")}</dt><dd>{o.total.toLocaleString(lang === "en" ? "en-GB" : "fr-FR", { style: "currency", currency: o.currency.toUpperCase() })}</dd>
              {(o.firstName || o.city) && (<><dt className="text-muted-foreground">{t("confirmation.delivery")}</dt><dd>{[o.firstName, [o.postalCode, o.city].filter(Boolean).join(" ")].filter(Boolean).join(" · ")}</dd></>)}
            </dl>
            <p className="mt-6 text-sm">{t("confirmation.footer", { min: capProduct.dispatchMinHours, max: capProduct.dispatchMaxHours, days: capProduct.returnDays })}</p>
          </>
        )}
        <LLink page="home" className="caption mt-10 inline-block underline">{t("common.backHome")}</LLink>
      </main>
      <Footer />
    </div>
  );
}
