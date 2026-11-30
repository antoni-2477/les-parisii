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

export function CapCheckout() {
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
      environment: getStripeEnvironment(),
      returnUrl: `${window.location.origin}/commande/confirmation?session_id={CHECKOUT_SESSION_ID}`,
    } });
    if ("error" in result) throw new Error(result.error);
    return result.clientSecret;
  };

  if (open) {
    return (
      <div className="mt-6 border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <p className="caption">Paiement · {quantity} × {capProduct.price} €</p>
          <button type="button" onClick={() => setOpen(false)} aria-label="Fermer le paiement" className="text-muted-foreground hover:text-foreground"><X className="size-4" /></button>
        </div>
        <EmbeddedCheckoutProvider stripe={getStripe()} options={{ fetchClientSecret }}>
          <EmbeddedCheckout />
        </EmbeddedCheckoutProvider>
      </div>
    );
  }

  const counter = stock && <p data-testid="stock-counter" className="caption mt-6 text-muted-foreground">Série {capProduct.series} · {stockCounter(stock)}</p>;
  if (stock && isSoldOut(stock)) return <>{counter}<SoldOut /></>;
  const maxQty = stock ? maxPurchasable(stock) : capProduct.maxQuantity;

  return (
    <>{counter}
    <div className="mt-6">
      <div className="mb-3 flex items-center gap-4">
        <span className="text-sm text-muted-foreground">Quantité</span>
        <div className="flex items-center border border-border">
          <button type="button" aria-label="Diminuer la quantité" disabled={quantity <= 1} onClick={() => setQuantity((q) => q - 1)} className="p-2 disabled:opacity-40"><Minus className="size-4" /></button>
          <span aria-live="polite" className="w-8 text-center">{quantity}</span>
          <button type="button" aria-label="Augmenter la quantité" disabled={quantity >= maxQty} onClick={() => setQuantity((q) => q + 1)} className="p-2 disabled:opacity-40"><Plus className="size-4" /></button>
        </div>
      </div>
      <label className="mb-4 flex cursor-pointer items-center gap-3 text-sm">
        <Checkbox checked={notify} onCheckedChange={(v) => setNotify(v === true)} />
        Me prévenir des prochaines séries
      </label>
      <Button onClick={start} className="h-12 w-full rounded-none font-caption text-base uppercase shadow-none"><ShoppingBag />Ajouter au panier</Button>
      <p className="mt-2 text-center text-sm text-muted-foreground">Livraison offerte en France</p>
      {error && <p role="alert" className="mt-2 text-sm text-destructive">{error}</p>}
    </div>
    </>
  );
}

function SoldOut() {
  const join = useServerFn(joinWaitlist);
  const [email, setEmail] = useState("");
  const m = useMutation({ mutationFn: (e: string) => join({ data: { email: e } }) });
  function submit(ev: FormEvent) { ev.preventDefault(); m.mutate(email); }
  return (
    <div className="mt-6">
      <Button disabled className="h-12 w-full rounded-none font-caption text-base uppercase shadow-none">Série {capProduct.series} épuisée</Button>
      {m.isSuccess ? (
        <p role="status" className="mt-4 text-sm">C'est noté : nous vous préviendrons de la prochaine série.</p>
      ) : (
        <form onSubmit={submit} className="mt-4">
          <label htmlFor="waitlist-email" className="text-sm text-muted-foreground">Me prévenir des prochaines séries</label>
          <div className="mt-2 flex gap-2">
            <Input id="waitlist-email" type="email" required maxLength={255} placeholder="votre@email.fr" value={email} onChange={(e) => setEmail(e.target.value)} className="rounded-none" />
            <Button type="submit" disabled={m.isPending} className="rounded-none">Me prévenir</Button>
          </div>
          {m.isError && <p role="alert" className="mt-2 text-sm text-destructive">Adresse email invalide ou erreur, réessayez.</p>}
        </form>
      )}
    </div>
  );
}
