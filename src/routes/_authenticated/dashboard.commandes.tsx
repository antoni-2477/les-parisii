import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authHead } from "@/lib/auth";
import { carriers, formatOrderNumber, seriesLabel, statusLabel, type Carrier } from "@/lib/orders";
import { carrierForShipping, shippingSummary } from "@/lib/shipping";
import { getStock } from "@/lib/waitlist.functions";
import { listOrders, markShipped, resendShippedEmail, type AdminOrder } from "@/lib/orders.functions";

export const Route = createFileRoute("/_authenticated/dashboard/commandes")({ staticData: { sitemap: false },
  head: () => authHead("Commandes", "Suivi et expédition des commandes Les Parisii."),
  component: Orders,
});

const fmtDate = (d: string) => new Date(d).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" });

function Orders() {
  const listFn = useServerFn(listOrders);
  const q = useQuery({ queryKey: ["admin-orders"], queryFn: () => listFn() });
  const [tab, setTab] = useState<"a_expedier" | "expediee">("a_expedier");
  return (
    <div className="min-h-screen bg-background text-foreground">
      <main className="mx-auto max-w-4xl px-4 py-12 md:px-6">
        <Link to="/dashboard" className="caption underline">Mon compte</Link>
        <h1 className="mt-4 text-4xl">Commandes</h1>
        {q.isPending ? <p className="mt-8">Chargement…</p>
          : q.isError ? <p role="alert" className="mt-8 text-destructive">Chargement impossible.</p>
          : !q.data.isAdmin ? <p className="mt-8">Cette page est réservée aux administrateurs.</p>
          : <>
            <div role="tablist" className="mt-8 flex gap-6 border-b border-border">
              {(["a_expedier", "expediee"] as const).map((t) => (
                <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`caption pb-3 ${tab === t ? "border-b-2 border-foreground" : "text-muted-foreground"}`}>
                  {t === "a_expedier" ? "Payées" : "Expédiées"} ({q.data.orders.filter((o) => o.status === t).length})
                </button>
              ))}
            </div>
            <ul className="mt-6 grid gap-4">
              {q.data.orders.filter((o) => o.status === tab).map((o) => <OrderCard key={o.id} o={o} />)}
              {q.data.orders.every((o) => o.status !== tab) && <li className="text-muted-foreground">Aucune commande.</li>}
            </ul>
          </>}
      </main>
    </div>
  );
}

function OrderCard({ o }: { o: AdminOrder }) {
  const seriesTotal = useQuery({ queryKey: ["stock"], queryFn: () => getStock() }).data?.initial;
  const qc = useQueryClient();
  const shipFn = useServerFn(markShipped);
  const resendFn = useServerFn(resendShippedEmail);
  const [carrier, setCarrier] = useState<Carrier>(carrierForShipping(o.shipping_method));
  const [tracking, setTracking] = useState("");
  const refresh = () => qc.invalidateQueries({ queryKey: ["admin-orders"] });
  const ship = useMutation({ mutationFn: () => shipFn({ data: { orderId: o.id, carrier, trackingNumber: tracking } }), onSettled: refresh });
  const resend = useMutation({ mutationFn: () => resendFn({ data: { orderId: o.id } }), onSettled: refresh });
  const total = (o.amount_total / 100).toLocaleString("fr-FR", { style: "currency", currency: o.currency.toUpperCase() });
  return (
    <li className="border border-border bg-card p-5">
      <div className="grid gap-1 sm:grid-cols-[minmax(0,1fr)_auto]">
        <div className="min-w-0">
          <p className="caption text-muted-foreground">{formatOrderNumber(o.order_number)} · {statusLabel(o.status)}{o.series_start && o.series_end ? ` · ${seriesLabel(o.series_start, o.series_end, seriesTotal ?? o.series_end)}` : ""}</p>
          <p className="font-medium">{o.customer_name ?? "Client"} · <span className="break-all text-muted-foreground">{o.customer_email}</span></p>
          <p className="text-sm text-muted-foreground">{o.address.join(", ")}</p>
          <p className="text-sm">Livraison : {shippingSummary(o.shipping_method, o.shipping_amount) ?? "non renseignée"}</p>
        </div>
        <p className="text-sm sm:text-right">{fmtDate(o.created_at)}<br />{o.quantity} × casquette · {total}{o.environment === "sandbox" && <span className="ml-2 text-xs text-muted-foreground">(test)</span>}{o.hors_stock && <span className="ml-2 border border-border px-1.5 text-xs uppercase">Hors stock</span>}</p>
      </div>
      {o.status === "a_expedier" ? (
        <form className="mt-4 grid gap-2 sm:grid-cols-[auto_minmax(0,1fr)_auto]" onSubmit={(e) => { e.preventDefault(); ship.mutate(); }}>
          <select aria-label="Transporteur" value={carrier} onChange={(e) => setCarrier(e.target.value as Carrier)} className="h-10 border border-input bg-background px-3 text-sm">
            {(Object.keys(carriers) as Carrier[]).map((c) => <option key={c} value={c}>{carriers[c].label}</option>)}
          </select>
          <Input aria-label="Numéro de suivi" placeholder="Numéro de suivi" required value={tracking} onChange={(e) => setTracking(e.target.value)} />
          <Button type="submit" disabled={ship.isPending || tracking.trim() === ""}>Marquer comme expédiée</Button>
          {ship.isError && <p role="alert" className="text-sm text-destructive sm:col-span-3">{ship.error.message.includes("invalide") ? "Numéro de suivi invalide (4 à 40 lettres ou chiffres)." : "L'opération a échoué."}</p>}
        </form>
      ) : (
        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
          <span>Expédiée le {o.shipped_at ? fmtDate(o.shipped_at) : "—"} · {o.carrier ? carriers[o.carrier as Carrier].label : ""} {o.tracking_number}</span>
          {o.email_sent_at ? <span className="text-muted-foreground">Email envoyé</span> : <>
            <span className="text-destructive">Email non envoyé</span>
            <Button size="sm" variant="outline" disabled={resend.isPending} onClick={() => resend.mutate()}>Réessayer</Button>
          </>}
        </div>
      )}
    </li>
  );
}
