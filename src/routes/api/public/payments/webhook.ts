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
            const { sellStock, addToWaitlist } = await import("@/lib/waitlist.server");
            const { recordOrder, sendConfirmation, markOutOfStock } = await import("@/lib/orders.server");
            const { createStripeClient } = await import("@/lib/stripe.server");
            const items = await createStripeClient(env).checkout.sessions.listLineItems(s.id);
            const qty = items.data.reduce((n, i) => n + (i.quantity ?? 0), 0);
            const order = await recordOrder(s, env, qty);
            if (order) {
              if (!(await sellStock(qty))) {
                console.error("Stock insuffisant pour la commande", s.id);
                await markOutOfStock(order.id);
              }
              const email = waitlistEmailFromCheckout({ ...s, payment_status: "paid" });
              if (email) await addToWaitlist(email, "achat");
              try { await sendConfirmation(order); } catch (e) { console.error("Confirmation email failed", s.id, e); }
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
