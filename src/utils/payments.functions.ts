import { createServerFn } from "@tanstack/react-start";
import { type StripeEnv, createStripeClient, getStripeErrorMessage } from "@/lib/stripe.server";
import { capProduct } from "@/lib/product";
import { stripeShippingOptions } from "@/lib/shipping";
import { checkoutReturnUrl, genericPaymentError, isOrderSummaryExpired, orderSummaryExpiredMessage, toOrderSummary, type OrderSummary } from "@/lib/checkout";

const isEnv = (e: unknown): e is StripeEnv => e === "sandbox" || e === "live";

export const createCheckoutSession = createServerFn({ method: "POST" })
  .inputValidator((data: { quantity: number; environment: StripeEnv; notify: boolean; locale?: "fr" | "en" }) => {
    if (!Number.isInteger(data.quantity) || data.quantity < 1 || data.quantity > capProduct.maxQuantity) throw new Error("Quantité invalide");
    if (!isEnv(data.environment)) throw new Error("Environnement invalide");
    if (typeof data.notify !== "boolean") throw new Error("Choix invalide");
    if (data.locale !== undefined && data.locale !== "fr" && data.locale !== "en") throw new Error("Langue invalide");
    return data;
  })
  .handler(async ({ data }): Promise<{ clientSecret: string } | { error: string }> => {
    const lang = data.locale ?? "fr";
    try {
      const { assertWithinRateLimit } = await import("@/lib/rate-limit.server");
      await assertWithinRateLimit("checkout", lang);
      const { readStock } = await import("@/lib/waitlist.server");
      const stock = (await readStock()).remaining;
      const en = lang === "en";
      if (stock < data.quantity) return { error: stock === 0 ? (en ? "Series 01 sold out" : "Série 01 épuisée") : en ? `Only ${stock} cap(s) left` : `Il reste seulement ${stock} casquette(s)` };
      const stripe = createStripeClient(data.environment);
      const prices = await stripe.prices.list({ lookup_keys: [capProduct.priceId] });
      const price = prices.data[0];
      if (!price) return { error: en ? "Product not found" : "Produit introuvable" };
      const session = await stripe.checkout.sessions.create({
        line_items: [{ price: price.id, quantity: data.quantity }],
        mode: "payment",
        ui_mode: "embedded_page",
        locale: en ? "en" : "fr",
        return_url: checkoutReturnUrl(process.env["VITE_SITE_URL"], lang),
        automatic_tax: { enabled: true },
        shipping_address_collection: { allowed_countries: [...capProduct.shippingCountries] },
        shipping_options: stripeShippingOptions(en ? "en" : "fr"),
        payment_intent_data: { description: capProduct.name },
        metadata: { managed_payments: "false", notify: data.notify ? "1" : "0", lang: en ? "en" : "fr" },
      });
      return { clientSecret: session.client_secret ?? "" };
    } catch (error) {
      return { error: getStripeErrorMessage(error, lang) };
    }
  });

export type { OrderSummary } from "@/lib/checkout";

export const getOrderSummary = createServerFn({ method: "POST" })
  .inputValidator((data: { sessionId: string; environment: StripeEnv; locale?: "fr" | "en" }) => {
    if (!/^cs_[a-zA-Z0-9_]+$/.test(data.sessionId)) throw new Error("Commande invalide");
    if (!isEnv(data.environment)) throw new Error("Environnement invalide");
    if (data.locale !== undefined && data.locale !== "fr" && data.locale !== "en") throw new Error("Langue invalide");
    return data;
  })
  .handler(async ({ data }): Promise<OrderSummary | { error: string }> => {
    const lang = data.locale ?? "fr";
    try {
      const { assertWithinRateLimit } = await import("@/lib/rate-limit.server");
      await assertWithinRateLimit("order_summary", lang);
    } catch (error) {
      return { error: error instanceof Error ? error.message : genericPaymentError(lang) };
    }
    try {
      const stripe = createStripeClient(data.environment);
      const s = await stripe.checkout.sessions.retrieve(data.sessionId, { expand: ["line_items"] });
      if (isOrderSummaryExpired(s.created)) return { error: orderSummaryExpiredMessage(lang) };
      return toOrderSummary(s);
    } catch (error) {
      return { error: getStripeErrorMessage(error, lang) };
    }
  });
