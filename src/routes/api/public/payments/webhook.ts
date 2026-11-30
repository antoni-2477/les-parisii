import { createFileRoute } from "@tanstack/react-router";
import { type StripeEnv, verifyWebhook } from "@/lib/stripe.server";
import { waitlistEmailFromCheckout } from "@/lib/waitlist";

export const Route = createFileRoute("/api/public/payments/webhook")({ staticData: { sitemap: false },
  server: {
    handlers: {
      POST: async ({ request }) => {
        const rawEnv = new URL(request.url).searchParams.get("env");
        if (rawEnv !== "sandbox" && rawEnv !== "live") return Response.json({ received: true, ignored: "invalid env" });
        const env: StripeEnv = rawEnv;
        try {
          const event = await verifyWebhook(request, env);
          const s = event.data.object;
          const paidNow = (event.type === "checkout.session.completed" && s.payment_status !== "unpaid") || event.type === "checkout.session.async_payment_succeeded";
          if (paidNow) {
            console.log("Commande payée", s.id, env);
            const { addToWaitlist } = await import("@/lib/waitlist.server");
            const { recordOrder, sendConfirmation, sellForOrder } = await import("@/lib/orders.server");
            const { createStripeClient } = await import("@/lib/stripe.server");
            const items = await createStripeClient(env).checkout.sessions.listLineItems(s.id);
            const qty = items.data.reduce((n, i) => n + (i.quantity ?? 0), 0);
            const recorded = await recordOrder(s, env, qty);
            if (recorded) {
              const { capProduct } = await import("@/lib/product");
              const order = await sellForOrder(recorded, capProduct.productId);
              const email = waitlistEmailFromCheckout({ ...s, payment_status: "paid" });
              if (email) await addToWaitlist(email, "achat");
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
