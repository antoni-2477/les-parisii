import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authHead } from "@/lib/auth";
import { formatOrderNumber } from "@/lib/orders";
import {
  DAY_MS, TARGET_CAPS, TARGET_REVENUE_CENTS, conversionRate, estimatedSellOut, expectedSales, filterOrders, latestFollowers, paceStatus,
  progressStatus, purchaseTestStats, revenueExShipping, shippingStats, soldCaps, weeklySeries, type Status,
} from "@/lib/objectifs";
import { addFollowers, addPurchaseTest, addWeekly, deleteObjectifRow, getObjectifs, saveObjectifsSettings, type ObjectifsData } from "@/lib/objectifs.functions";

export const Route = createFileRoute("/_authenticated/dashboard/objectifs")({ staticData: { sitemap: false },
  head: () => authHead("Objectifs", "Suivi des objectifs Les Parisii."),
  component: Objectifs,
});

const KEY = ["admin-objectifs"];
const eur = (c: number) => (c / 100).toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
const pct = (n: number | null) => (n === null ? "—" : `${n.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} %`);
const fdate = (d: Date | string) => new Date(d).toLocaleDateString("fr-FR", { dateStyle: "medium" });
const fdatetime = (d: string) => new Date(d).toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" });
const dur = (s: number | null) => (s === null ? "—" : `${Math.floor(s / 60)} min ${String(Math.round(s % 60)).padStart(2, "0")} s`);
const statusText: Record<Status, string> = { atteint: "Atteint", en_bonne_voie: "En bonne voie", a_surveiller: "À surveiller" };
const statusClass: Record<Status, string> = { atteint: "border-emerald-800 text-emerald-900", en_bonne_voie: "border-foreground text-foreground", a_surveiller: "border-amber-800 text-amber-900" };

function Objectifs() {
  const getFn = useServerFn(getObjectifs);
  const q = useQuery({ queryKey: KEY, queryFn: () => getFn(), refetchInterval: 60_000 });
  const qc = useQueryClient();
  useEffect(() => {
    let subscribedOnce = false;
    const channel = supabase
      .channel(`objectifs-stock-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "stock", filter: "product_id=eq.la_casquette" }, () => {
        void qc.invalidateQueries({ queryKey: KEY });
      })
      .subscribe((status) => {
        if (status !== "SUBSCRIBED") return;
        if (subscribedOnce) void qc.invalidateQueries({ queryKey: KEY });
        subscribedOnce = true;
      });
    return () => { void supabase.removeChannel(channel); };
  }, [qc]);
  const updatedAt = q.dataUpdatedAt ? new Date(q.dataUpdatedAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) : null;
  return (
    <div className="min-h-screen bg-background text-foreground">
      <main className="mx-auto max-w-5xl px-4 py-12 md:px-6">
        <nav aria-label="Administration" className="caption flex gap-4"><Link to="/dashboard" className="underline">Mon compte</Link><Link to="/dashboard/admin" className="underline">Administration</Link></nav>
        <h1 className="mt-4 text-4xl">Objectifs</h1>
        {updatedAt && <p aria-live="polite" className="caption mt-2 text-muted-foreground">Mis à jour à {updatedAt}</p>}
        {q.isPending ? <p className="mt-8">Chargement…</p>
          : q.isError ? <p role="alert" className="mt-8 text-destructive">Chargement impossible.</p>
          : !q.data.isAdmin ? <p className="mt-8">Cette page est réservée aux administrateurs.</p>
          : <Board data={q.data} />}
      </main>
    </div>
  );
}

function Bar({ value, label }: { value: number; label: string }) {
  const v = Math.max(0, Math.min(100, value));
  return <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v)} className="mt-2 h-2 w-full bg-border"><div className="h-2 bg-foreground" style={{ width: `${v}%` }} /></div>;
}
function Badge({ s }: { s: Status }) { return <span className={`caption inline-block border px-2 py-0.5 ${statusClass[s]}`}>{statusText[s]}</span>; }
function Section({ title, children }: { title: string; children: ReactNode }) { return <section className="mt-12 border-t border-border pt-6"><h2 className="text-2xl">{title}</h2>{children}</section>; }
function Kpi({ label, value, target, ok, note }: { label: string; value: string; target: string; ok?: boolean | null; note?: string }) {
  return <div className="border border-border p-4"><p className="caption text-muted-foreground">{label}</p><p className="mt-1 text-2xl">{value}</p><p className="text-sm text-muted-foreground">Cible : {target}{ok === undefined || ok === null ? "" : ok ? " · atteint" : " · non atteint"}</p>{note && <p className="text-xs text-muted-foreground">{note}</p>}</div>;
}

function Board({ data }: { data: ObjectifsData }) {
  const [includeTest, setIncludeTest] = useState(false);
  const now = Date.now();
  const { date_lancement: launch, date_cible: target } = data.settings;
  const orders = useMemo(() => filterOrders(data.orders, includeTest), [data.orders, includeTest]);
  const sold = soldCaps(orders);
  const revenue = revenueExShipping(orders);
  const expected = expectedSales(launch, target, now);
  const pace = paceStatus(sold, expected);
  const sellOut = estimatedSellOut(sold, launch, now);
  const ship = shippingStats(orders, now);
  const overs = orders.filter((o) => o.hors_stock).length;
  const latest = data.weekly[0];
  const fol = latestFollowers(data.followers, data.weekly);
  const folText = fol ? `Dernier relevé : ${fdate(fol.date)}` : "Aucun relevé";
  const returnsPct = latest && orders.length ? (latest.retours_mois / orders.length) * 100 : null;
  const conv = latest ? conversionRate(orders.length, latest.visites) : null;
  const tests = purchaseTestStats(data.tests);
  const daysLeft = Math.max(0, Math.ceil((new Date(`${target}T00:00:00Z`).getTime() - now) / DAY_MS));
  const o3 = progressStatus(sold / TARGET_CAPS, pace !== "En retard");
  const o2 = progressStatus((fol?.value ?? 0) / 1000, !!latest && latest.part_instagram >= 30 && (conv ?? 0) >= 2);
  const o1: Status = tests.reached ? "atteint" : tests.pct !== null && tests.pct >= 60 ? "en_bonne_voie" : "a_surveiller";

  return <>
    <Settings data={data} includeTest={includeTest} setIncludeTest={setIncludeTest} daysLeft={daysLeft} />

    <div className="mt-8 grid gap-4 md:grid-cols-3">
      <Card title="Objectif 1 — Achat simple" value={pct(tests.pct)} target="≥ 80 % de réussite, ≤ 3 min" progress={tests.pct ?? 0} s={o1} />
      <Card title="Objectif 2 — Instagram" value={`${fol?.value ?? 0} abonnés`} target="1 000 abonnés" note={folText} progress={(fol?.value ?? 0) / 10} s={o2} />
      <Card title="Objectif 3 — Série 01" value={`${sold} / ${TARGET_CAPS}`} target={`100 casquettes au ${fdate(target)}`} progress={sold} s={o3} />
    </div>

    <Section title="Objectif 3 — Écouler la série 01">
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="border border-border p-4"><p className="caption text-muted-foreground">Casquettes vendues</p><p className="mt-1 text-2xl">{sold} / {TARGET_CAPS}</p><Bar value={sold} label="Casquettes vendues" /></div>
        <div className="border border-border p-4"><p className="caption text-muted-foreground">Chiffre d'affaires hors livraison</p><p className="mt-1 text-2xl">{eur(revenue)} / {eur(TARGET_REVENUE_CENTS)}</p><Bar value={(revenue / TARGET_REVENUE_CENTS) * 100} label="Chiffre d'affaires" /><p className="mt-2 text-xs text-muted-foreground">Total payé moins les frais de livraison.</p></div>
        <Kpi label="Rythme" value={pace} target={`${expected.toFixed(1).replace(".", ",")} ventes à ce jour (≈ 33/mois)`} />
        <Kpi label="Épuisement estimé" value={sellOut ? fdate(sellOut) : "—"} target={fdate(target)} ok={sellOut ? sellOut.getTime() <= new Date(`${target}T23:59:59Z`).getTime() : null} />
        <Kpi label="Expédiées en moins de 72 h" value={pct(ship.pctWithin72)} target="100 %" />
        <Kpi label="Délai moyen d'expédition" value={ship.avgHours === null ? "—" : `${ship.avgHours.toFixed(1).replace(".", ",")} h`} target="< 72 h" ok={ship.avgHours === null ? null : ship.avgHours < 72} />
        <Kpi label="Commandes en survente" value={String(overs)} target="0" ok={overs === 0} />
        <Kpi label="Retours et réclamations" value={pct(returnsPct)} target="< 5 % des commandes" ok={returnsPct === null ? null : returnsPct < 5} />
      </div>
      <h3 className="caption mt-6">Payées non expédiées depuis plus de 48 h</h3>
      {ship.late.length === 0 ? <p className="mt-2 text-sm text-muted-foreground">Aucune.</p> :
        <ul className="mt-2 grid gap-2">{ship.late.map((o) => <li key={o.id} className={`flex flex-wrap justify-between gap-2 border p-3 text-sm ${o.alert ? "border-destructive text-destructive" : "border-border"}`}><span>{formatOrderNumber(o.order_number)} · {o.customer_name ?? "—"}</span><span>{Math.floor(o.ageHours)} h{o.alert ? " · alerte > 72 h" : ""}</span></li>)}</ul>}
      <Chart orders={orders} launch={launch} target={target} now={now} />
    </Section>

    <Section title="Objectif 2 — Univers de marque et Instagram">
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi label="Abonnés Instagram" value={String(fol?.value ?? "—")} target="1 000" ok={fol ? fol.value >= 1000 : null} note={folText} />
        <Kpi label="Visites du site" value={latest ? latest.visites.toLocaleString("fr-FR") : "—"} target="5 000" ok={latest ? latest.visites >= 5000 : null} />
        <Kpi label="Taux de conversion" value={pct(conv)} target="≥ 2 %" ok={conv === null ? null : conv >= 2} />
        <Kpi label="Visites venant d'Instagram" value={pct(latest?.part_instagram ?? null)} target="≥ 30 %" ok={latest ? latest.part_instagram >= 30 : null} />
      </div>
      <p className="mt-2 text-xs text-muted-foreground">D'après le dernier relevé ; visites lues dans Vercel Web Analytics.</p>
      <FollowersForm />
      {data.followers.length > 0 && <div className="mt-6 overflow-x-auto"><table className="w-full text-sm"><caption className="caption mb-2 text-left">Saisies des abonnés</caption><thead><tr className="border-b border-border text-left"><th className="py-2 pr-3">Date</th><th className="pr-3">Abonnés</th><th><span className="sr-only">Actions</span></th></tr></thead>
        <tbody>{data.followers.map((r) => <tr key={r.id} className="border-b border-border"><td className="py-2 pr-3">{fdatetime(r.releve_le)}</td><td className="pr-3">{r.abonnes}</td><td><DeleteButton table="abonnes_instagram" id={r.id} label={`Supprimer la saisie du ${fdatetime(r.releve_le)}`} /></td></tr>)}</tbody></table></div>}
      <WeeklyForm />
      {data.weekly.length > 0 && <div className="mt-6 overflow-x-auto"><table className="w-full text-sm"><caption className="caption mb-2 text-left">Historique des relevés</caption><thead><tr className="border-b border-border text-left"><th className="py-2 pr-3">Semaine</th><th className="pr-3">Visites</th><th className="pr-3">Abonnés</th><th className="pr-3">Part Instagram</th><th className="pr-3">Retours</th><th><span className="sr-only">Actions</span></th></tr></thead>
        <tbody>{data.weekly.map((w) => <tr key={w.id} className="border-b border-border"><td className="py-2 pr-3">{fdate(w.semaine)}</td><td className="pr-3">{w.visites}</td><td className="pr-3">{w.abonnes_instagram}</td><td className="pr-3">{pct(w.part_instagram)}</td><td className="pr-3">{w.retours_mois}</td><td><DeleteButton table="indicateurs_hebdo" id={w.id} label={`Supprimer le relevé du ${fdate(w.semaine)}`} /></td></tr>)}</tbody></table></div>}
    </Section>

    <Section title="Objectif 1 — Achat simple et rapide">
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <Kpi label="Réussite sans aide" value={pct(tests.pct)} target="≥ 80 %" ok={tests.pct === null ? null : tests.pct >= 80} />
        <Kpi label="Durée médiane" value={dur(tests.median)} target="≤ 3 min" ok={tests.median === null ? null : tests.median <= 180} />
        <Kpi label="Statut" value={tests.reached ? "Atteint" : "Non atteint"} target={`${data.tests.length} test${data.tests.length > 1 ? "s" : ""}`} />
      </div>
      <TestForm />
      {data.tests.length > 0 && <div className="mt-6 overflow-x-auto"><table className="w-full text-sm"><caption className="caption mb-2 text-left">Tests d'achat</caption><thead><tr className="border-b border-border text-left"><th className="py-2 pr-3">Testeur</th><th className="pr-3">Date</th><th className="pr-3">Sans aide</th><th className="pr-3">Durée</th><th className="pr-3">Appareil</th><th className="pr-3">Remarque</th><th><span className="sr-only">Actions</span></th></tr></thead>
        <tbody>{data.tests.map((t) => <tr key={t.id} className="border-b border-border align-top"><td className="py-2 pr-3">{t.prenom}</td><td className="pr-3">{fdate(t.date_test)}</td><td className="pr-3">{t.reussi ? "Oui" : "Non"}</td><td className="pr-3">{dur(t.duree_secondes)}</td><td className="pr-3">{t.appareil || "—"}</td><td className="max-w-xs pr-3">{t.remarque || "—"}</td><td><DeleteButton table="tests_achat" id={t.id} label={`Supprimer le test de ${t.prenom}`} /></td></tr>)}</tbody></table></div>}
    </Section>

    <section className="mt-12 grid gap-4 border-t border-border pt-6 sm:grid-cols-2">
      <div className="border border-border p-4"><p className="caption text-muted-foreground">Inscrits confirmés à la liste d'attente</p><p className="mt-1 text-3xl">{data.waitlistConfirmed}</p></div>
      <div className="border border-border p-4"><p className="caption text-muted-foreground">Messages Bonjour sans réponse</p><p className="mt-1 text-3xl">{data.unansweredMessages}</p></div>
    </section>
  </>;
}

function Card({ title, value, target, progress, s, note }: { title: string; value: string; target: string; progress: number; s: Status; note?: string }) {
  return <div className="border border-border p-4"><p className="caption">{title}</p><p className="mt-2 text-3xl">{value}</p><p className="text-sm text-muted-foreground">Cible : {target}</p>{note && <p className="text-xs text-muted-foreground">{note}</p>}<Bar value={progress} label={title} /><div className="mt-3"><Badge s={s} /></div></div>;
}

function Settings({ data, includeTest, setIncludeTest, daysLeft }: { data: ObjectifsData; includeTest: boolean; setIncludeTest: (b: boolean) => void; daysLeft: number }) {
  const fn = useServerFn(saveObjectifsSettings);
  const qc = useQueryClient();
  const [l, setL] = useState(data.settings.date_lancement);
  const [t, setT] = useState(data.settings.date_cible);
  const m = useMutation({ mutationFn: () => fn({ data: { date_lancement: l, date_cible: t } }), onSuccess: () => qc.invalidateQueries({ queryKey: KEY }) });
  return <form className="mt-8 grid gap-4 border-y border-border py-6 md:grid-cols-[1fr_1fr_auto] md:items-end" onSubmit={(e) => { e.preventDefault(); m.mutate(); }}>
    <div><label htmlFor="obj-launch" className="caption">Date de lancement</label><Input id="obj-launch" type="date" value={l} onChange={(e) => setL(e.target.value)} className="mt-2" required /></div>
    <div><label htmlFor="obj-target" className="caption">Date cible</label><Input id="obj-target" type="date" value={t} onChange={(e) => setT(e.target.value)} className="mt-2" required /></div>
    <Button type="submit" disabled={m.isPending}>Enregistrer les dates</Button>
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" role="switch" aria-checked={includeTest} checked={includeTest} onChange={(e) => setIncludeTest(e.target.checked)} className="h-4 w-4" />Inclure les commandes de test</label>
    <p className="text-sm md:col-span-2"><span className="text-2xl">{daysLeft}</span> jour{daysLeft > 1 ? "s" : ""} restant{daysLeft > 1 ? "s" : ""} avant la date cible</p>
    {m.isError && <p role="alert" className="text-sm text-destructive md:col-span-3">Enregistrement impossible : vérifie que la date cible suit le lancement.</p>}
    {m.isSuccess && <p role="status" className="text-sm md:col-span-3">Dates enregistrées.</p>}
  </form>;
}

function useSave<T>(fn: (a: { data: T }) => Promise<unknown>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (d: T) => fn({ data: d }), onSuccess: () => qc.invalidateQueries({ queryKey: KEY }) });
}
const today = () => new Date().toISOString().slice(0, 10);
function Field({ id, label, children }: { id: string; label: string; children: (id: string) => ReactNode }) { return <div><label htmlFor={id} className="caption">{label}</label><div className="mt-2">{children(id)}</div></div>; }

function FollowersForm() {
  const m = useSave(useServerFn(addFollowers));
  const [v, setV] = useState("");
  function submit(e: FormEvent) { e.preventDefault(); m.mutate({ abonnes: Number(v) }, { onSuccess: () => setV("") }); }
  return <form onSubmit={submit} className="mt-6 border border-border p-4"><h3 className="caption">Saisir les abonnés Instagram</h3>
    <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
      <Field id="f-abonnes" label="Nombre d'abonnés">{(id) => <Input id={id} type="number" min={0} step={1} required value={v} onChange={(e) => setV(e.target.value)} />}</Field>
      <Button type="submit" disabled={m.isPending}>Enregistrer</Button>
    </div>
    {m.isError && <p role="alert" className="mt-2 text-sm text-destructive">Valeur invalide ou enregistrement impossible.</p>}
    {m.isSuccess && <p role="status" className="mt-2 text-sm">Abonnés enregistrés.</p>}
  </form>;
}

function WeeklyForm() {
  const m = useSave(useServerFn(addWeekly));
  const [f, setF] = useState({ semaine: today(), visites: "", abonnes: "", part: "", retours: "0" });
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  function submit(e: FormEvent) { e.preventDefault(); m.mutate({ semaine: f.semaine, visites: Number(f.visites), abonnes_instagram: Number(f.abonnes), part_instagram: Number(f.part), retours_mois: Number(f.retours) }, { onSuccess: () => setF({ ...f, visites: "", abonnes: "", part: "" }) }); }
  return <form onSubmit={submit} className="mt-6 border border-border p-4"><h3 className="caption">Relevé de la semaine</h3>
    <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
      <Field id="w-date" label="Date">{(id) => <Input id={id} type="date" required value={f.semaine} onChange={set("semaine")} />}</Field>
      <Field id="w-visites" label="Visites">{(id) => <Input id={id} type="number" min={0} step={1} required value={f.visites} onChange={set("visites")} />}</Field>
      <Field id="w-abonnes" label="Abonnés Instagram">{(id) => <Input id={id} type="number" min={0} step={1} required value={f.abonnes} onChange={set("abonnes")} />}</Field>
      <Field id="w-part" label="Part Instagram (%)">{(id) => <Input id={id} type="number" min={0} max={100} step={0.1} required value={f.part} onChange={set("part")} />}</Field>
      <Field id="w-retours" label="Retours du mois">{(id) => <Input id={id} type="number" min={0} step={1} required value={f.retours} onChange={set("retours")} />}</Field>
    </div>
    <Button type="submit" className="mt-4" disabled={m.isPending}>Enregistrer le relevé</Button>
    {m.isError && <p role="alert" className="mt-2 text-sm text-destructive">Valeurs invalides ou enregistrement impossible.</p>}
  </form>;
}

function TestForm() {
  const m = useSave(useServerFn(addPurchaseTest));
  const empty = { prenom: "", date: today(), reussi: "oui", min: "", sec: "0", appareil: "", remarque: "" };
  const [f, setF] = useState(empty);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  function submit(e: FormEvent) { e.preventDefault(); m.mutate({ prenom: f.prenom, date_test: f.date, reussi: f.reussi === "oui", duree_secondes: Number(f.min) * 60 + Number(f.sec), appareil: f.appareil, remarque: f.remarque }, { onSuccess: () => setF(empty) }); }
  return <form onSubmit={submit} className="mt-6 border border-border p-4"><h3 className="caption">Ajouter un test d'achat</h3>
    <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <Field id="t-prenom" label="Prénom du testeur">{(id) => <Input id={id} required maxLength={80} value={f.prenom} onChange={set("prenom")} />}</Field>
      <Field id="t-date" label="Date">{(id) => <Input id={id} type="date" required value={f.date} onChange={set("date")} />}</Field>
      <Field id="t-reussi" label="Réussi sans aide">{(id) => <select id={id} value={f.reussi} onChange={set("reussi")} className="h-9 w-full border border-input bg-transparent px-3 text-sm"><option value="oui">Oui</option><option value="non">Non</option></select>}</Field>
      <Field id="t-min" label="Durée (minutes)">{(id) => <Input id={id} type="number" min={0} step={1} required value={f.min} onChange={set("min")} />}</Field>
      <Field id="t-sec" label="Durée (secondes)">{(id) => <Input id={id} type="number" min={0} max={59} step={1} required value={f.sec} onChange={set("sec")} />}</Field>
      <Field id="t-appareil" label="Appareil">{(id) => <Input id={id} maxLength={80} value={f.appareil} onChange={set("appareil")} />}</Field>
    </div>
    <div className="mt-3"><Field id="t-remarque" label="Remarque">{(id) => <textarea id={id} maxLength={1000} value={f.remarque} onChange={set("remarque")} className="min-h-20 w-full border border-input bg-transparent p-3 text-sm" />}</Field></div>
    <Button type="submit" className="mt-4" disabled={m.isPending}>Ajouter le test</Button>
    {m.isError && <p role="alert" className="mt-2 text-sm text-destructive">Valeurs invalides ou enregistrement impossible.</p>}
  </form>;
}

function DeleteButton({ table, id, label }: { table: "indicateurs_hebdo" | "tests_achat" | "abonnes_instagram"; id: string; label: string }) {
  const m = useSave(useServerFn(deleteObjectifRow));
  return <Button type="button" variant="ghost" size="sm" aria-label={label} disabled={m.isPending} onClick={() => { if (confirm("Supprimer cette ligne ?")) m.mutate({ table, id }); }}>Supprimer</Button>;
}

function Chart({ orders, launch, target, now }: { orders: Parameters<typeof weeklySeries>[0]; launch: string; target: string; now: number }) {
  const pts = weeklySeries(orders, launch, target, now);
  const W = 640, H = 240, P = 32;
  const max = Math.max(TARGET_CAPS, ...pts.map((p) => p.cumul ?? 0));
  const x = (i: number) => P + (i * (W - 2 * P)) / Math.max(pts.length - 1, 1);
  const y = (v: number) => H - P - (v * (H - 2 * P)) / max;
  const line = (vals: (number | null)[]) => vals.map((v, i) => (v === null ? "" : `${x(i)},${y(v)}`)).filter(Boolean).join(" ");
  const last = [...pts].reverse().find((p) => p.cumul !== null);
  return <figure className="mt-8"><figcaption className="caption">Ventes cumulées par semaine et trajectoire cible</figcaption>
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 w-full" role="img" aria-label={`Ventes cumulées : ${last?.cumul ?? 0} au ${last ? fdate(last.date) : "—"} ; cible ${TARGET_CAPS} au ${fdate(target)}.`}>
      <line x1={P} y1={H - P} x2={W - P} y2={H - P} stroke="currentColor" strokeOpacity={0.3} />
      <line x1={P} y1={P} x2={P} y2={H - P} stroke="currentColor" strokeOpacity={0.3} />
      <text x={P - 6} y={y(max) + 4} textAnchor="end" fontSize="10" fill="currentColor">{max}</text>
      <text x={P - 6} y={H - P + 4} textAnchor="end" fontSize="10" fill="currentColor">0</text>
      <polyline points={line(pts.map((p) => p.cible))} fill="none" stroke="currentColor" strokeDasharray="4 4" strokeOpacity={0.6} />
      <polyline points={line(pts.map((p) => p.cumul))} fill="none" stroke="currentColor" strokeWidth={2} />
      <text x={P} y={H - 8} fontSize="10" fill="currentColor">{fdate(launch)}</text>
      <text x={W - P} y={H - 8} textAnchor="end" fontSize="10" fill="currentColor">{fdate(target)}</text>
    </svg>
    <p className="mt-1 text-xs text-muted-foreground">Trait plein : ventes réelles · pointillé : trajectoire cible.</p>
  </figure>;
}
