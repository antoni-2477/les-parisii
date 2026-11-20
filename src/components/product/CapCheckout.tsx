import { useState } from "react";
import { EmbeddedCheckoutProvider, EmbeddedCheckout } from "@stripe/react-stripe-js";
import { Minus, Plus, ShoppingBag, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getStripe, getStripeEnvironment } from "@/lib/stripe";
import { capProduct } from "@/lib/product";
import { createCheckoutSession } from "@/utils/payments.functions";

export function CapCheckout() {
  const [quantity, setQuantity] = useState(1);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");

  function start() {
    setError("");
    try { getStripeEnvironment(); setOpen(true); } catch (e) { setError((e as Error).message); }
  }

  const fetchClientSecret = async () => {
    const result = await createCheckoutSession({ data: {
      quantity,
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

  return (
    <div className="mt-6">
      <div className="mb-3 flex items-center gap-4">
        <span className="text-sm text-muted-foreground">Quantité</span>
        <div className="flex items-center border border-border">
          <button type="button" aria-label="Diminuer la quantité" disabled={quantity <= 1} onClick={() => setQuantity((q) => q - 1)} className="p-2 disabled:opacity-40"><Minus className="size-4" /></button>
          <span aria-live="polite" className="w-8 text-center">{quantity}</span>
          <button type="button" aria-label="Augmenter la quantité" disabled={quantity >= capProduct.maxQuantity} onClick={() => setQuantity((q) => q + 1)} className="p-2 disabled:opacity-40"><Plus className="size-4" /></button>
        </div>
      </div>
      <Button onClick={start} className="h-12 w-full rounded-none font-caption text-base uppercase shadow-none"><ShoppingBag />Ajouter au panier</Button>
      <p className="mt-2 text-center text-sm text-muted-foreground">Livraison offerte en France</p>
      {error && <p role="alert" className="mt-2 text-sm text-destructive">{error}</p>}
    </div>
  );
}
