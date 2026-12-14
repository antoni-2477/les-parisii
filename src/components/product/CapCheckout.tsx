import { LLink } from "@/i18n/useLang";
import { useState, type FormEvent } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { EmbeddedCheckoutProvider, EmbeddedCheckout } from "@stripe/react-stripe-js";
import { Minus, Plus, ShoppingBag, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { getStock, joinWaitlist } from "@/lib/waitlist.functions";
import { getStripe, getStripeEnvironment } from "@/lib/stripe";
import { capProduct } from "@/lib/product";
import { isSoldOut, maxPurchasable, stockCounter } from "@/lib/stock";
import { useStockRealtime } from "@/hooks/use-stock-realtime";
import { createCheckoutSession } from "@/utils/payments.functions";
import { useTranslation } from "react-i18next";
import { useLang } from "@/i18n/useLang";

export function CapCheckout() {
  const { t } = useTranslation();
  const lang = useLang();
  const [quantity, setQuantity] = useState(1);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [notify, setNotify] = useState(false);
  const stockQuery = useQuery({ queryKey: ["stock"], queryFn: () => getStock() });
  useStockRealtime();
  const stock = stockQuery.data;

  function start() {
    setError("");
    try { getStripeEnvironment(); setOpen(true); } catch (e) { setError((e as Error).message); }
  }

  const fetchClientSecret = async () => {
    const result = await createCheckoutSession({ data: {
      quantity,
      notify,
      locale: lang,
      environment: getStripeEnvironment(),
    } });
    if ("error" in result) throw new Error(result.error);
    return result.clientSecret;
  };

  if (open) {
    return (
      <div className="mt-6 border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <p className="caption">{t("checkout.payment", { qty: quantity, price: capProduct.price })}</p>
          <button type="button" onClick={() => setOpen(false)} aria-label={t("checkout.close")} className="text-muted-foreground hover:text-foreground"><X className="size-4" /></button>
        </div>
        <EmbeddedCheckoutProvider stripe={getStripe()} options={{ fetchClientSecret }}>
          <EmbeddedCheckout />
        </EmbeddedCheckoutProvider>
      </div>
    );
  }

  const counter = stock && (() => {
    const remaining = Math.max(stock.remaining, 0);
    return (
      <div data-testid="stock-counter" role="status" aria-label={t("checkout.counterAria", { series: capProduct.series, remaining, initial: stock.initial })} className="mt-6 flex w-full items-stretch bg-counter text-counter-foreground sm:w-fit">
        <div aria-hidden className="flex items-center gap-2.5 py-2.5 pl-2.5 pr-4">
          <span className="h-[1.9rem] w-0.5 shrink-0 bg-counter-accent" />
          <div>
            <p className="font-caption text-[0.51rem] uppercase tracking-[0.18em] opacity-80">{t("checkout.limited")}</p>
            <p className="font-serif text-[1.275rem] leading-tight">{t("checkout.seriesLabel", { series: capProduct.series })}</p>
          </div>
        </div>
        <div aria-hidden className="my-2 w-px bg-counter-foreground/40" />
        <div aria-hidden className="flex flex-col justify-center px-4 py-2 text-center">
          <p className="font-serif leading-none"><span className="text-[2.04rem]">{remaining}</span><span className="text-[1.06rem]"> / {stock.initial}</span></p>
          <p className="mt-1 text-[0.64rem] opacity-90">{t("checkout.capsLeft")}</p>
        </div>
      </div>
    );
  })();
  if (stock && isSoldOut(stock)) return <>{counter}<SoldOut /></>;
  const maxQty = stock ? maxPurchasable(stock) : capProduct.maxQuantity;

  return (
    <>{counter}
    <div className="mt-6">
      <div className="mb-3 flex items-center gap-4">
        <span className="text-sm text-muted-foreground">{t("checkout.quantity")}</span>
        <div className="flex items-center border border-border">
          <button type="button" aria-label={t("checkout.less")} disabled={quantity <= 1} onClick={() => setQuantity((q) => q - 1)} className="p-2 disabled:opacity-40"><Minus className="size-4" /></button>
          <span aria-live="polite" className="w-8 text-center">{quantity}</span>
          <button type="button" aria-label={t("checkout.more")} disabled={quantity >= maxQty} onClick={() => setQuantity((q) => q + 1)} className="p-2 disabled:opacity-40"><Plus className="size-4" /></button>
        </div>
      </div>
      <label className="mb-4 flex cursor-pointer items-center gap-3 text-sm">
        <Checkbox checked={notify} onCheckedChange={(v) => setNotify(v === true)} />
        {t("checkout.notify")}
      </label>
      <Button onClick={start} className="h-12 w-full rounded-none font-caption text-base uppercase shadow-none"><ShoppingBag />{t("checkout.add")}</Button>
      <p className="mt-2 text-center text-sm">{t("checkout.accept")} <LLink page="terms" className="underline">{t("footer.links.terms")}</LLink></p>
      <p className="mt-2 text-center text-sm text-muted-foreground">{t("checkout.freeFrance")}</p>
      {error && <p role="alert" className="mt-2 text-sm text-destructive">{error}</p>}
    </div>
    </>
  );
}

function SoldOut() {
  const { t } = useTranslation();
  const lang = useLang();
  const join = useServerFn(joinWaitlist);
  const [email, setEmail] = useState("");
  const m = useMutation({ mutationFn: (e: string) => join({ data: { email: e, locale: lang } }) });
  function submit(ev: FormEvent) { ev.preventDefault(); m.mutate(email); }
  return (
    <div className="mt-6">
      <Button disabled className="h-12 w-full rounded-none font-caption text-base uppercase shadow-none">{t("checkout.soldOut", { series: capProduct.series })}</Button>
      {m.isSuccess ? (
        <p role="status" className="mt-4 text-sm">{t(m.data.status === "confirmed" ? "checkout.waitlistDone" : "checkout.waitlistPending")}</p>
      ) : (
        <form onSubmit={submit} className="mt-4">
          <label htmlFor="waitlist-email" className="text-sm text-muted-foreground">{t("checkout.notify")}</label>
          <div className="mt-2 flex gap-2">
            <Input id="waitlist-email" type="email" required maxLength={255} placeholder={t("checkout.emailPlaceholder")} value={email} onChange={(e) => setEmail(e.target.value)} className="rounded-none" />
            <Button type="submit" disabled={m.isPending} className="rounded-none">{t("checkout.notifyBtn")}</Button>
          </div>
          {m.isError && <p role="alert" className="mt-2 text-sm text-destructive">{m.error instanceof Error ? m.error.message : t("checkout.waitlistError")}</p>}
        </form>
      )}
    </div>
  );
}
