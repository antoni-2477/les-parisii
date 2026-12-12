import { createFileRoute } from "@tanstack/react-router";
import { getStripeServerEnvironment, verifyWebhook } from "@/lib/stripe.server";
import { waitlistEmailFromCheckout } from "@/lib/waitlist";

export const Route = createFileRoute("/api/public/payments/webhook")({ staticData: { sitemap: false },
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const event = await verifyWebhook(request);
          const env = getStripeServerEnvironment();
          if (event.livemode !== (env === "live")) throw new Error("Stripe event environment mismatch");
          if (event.type !== "checkout.session.completed" && event.type !== "checkout.session.async_payment_succeeded" && event.type !== "checkout.session.async_payment_failed") return Response.json({ received: true });
          const s = event.data.object;
          const paidNow = (event.type === "checkout.session.completed" && s.payment_status !== "unpaid") || event.type === "checkout.session.async_payment_succeeded";
          if (paidNow) {
            console.log("Commande payée", s.id, env);
            const { addToWaitlist } = await import("@/lib/waitlist.server");
            const { recordOrder, sendConfirmation, sellForOrder } = await import("@/lib/orders.server");
            const { createStripeClient } = await import("@/lib/stripe.server");
            const stripe = createStripeClient(env);
            const items = await stripe.checkout.sessions.listLineItems(s.id);
            const qty = items.data.reduce((n, i) => n + (i.quantity ?? 0), 0);
            const rate = s.shipping_cost?.shipping_rate;
            let method: string | null = null;
            if (rate) {
              try {
                const r = typeof rate === "string" ? await stripe.shippingRates.retrieve(rate) : rate;
                method = r.metadata?.["shipping_id"] ?? null;
              } catch (e) { console.error("Shipping rate lookup failed", s.id, e); }
            }
            const recorded = await recordOrder(s, env, qty, { method, amount: s.shipping_cost?.amount_total ?? 0 }, s.metadata?.["lang"] === "en" ? "en" : "fr");
            if (recorded) {
              const { capProduct } = await import("@/lib/product");
              const order = await sellForOrder(recorded, capProduct.productId);
              const email = waitlistEmailFromCheckout({ ...s, payment_status: "paid" });
              if (email) await addToWaitlist(email, "achat", s.metadata?.["lang"] === "en" ? "en" : "fr");
              try { await sendConfirmation(order); } catch (e) { console.error("Confirmation email failed", s.id, e); }
              try {
                const { notifyOwnerOfSale } = await import("@/lib/owner-notifications.server");
                await notifyOwnerOfSale(order, s.collected_information?.shipping_details?.address?.city ?? null);
              } catch (e) { console.error("Owner notifications failed", s.id, e); }
            }
          }
          else if (event.type === "checkout.session.async_payment_failed") console.log("Paiement différé échoué", s.id, env);
          return Response.json({ received: true });
        } catch (e) {
          console.error("Webhook error:", e);
          return new Response("Webhook error", { status: 400 });
        }
      },
    },
  },
});
