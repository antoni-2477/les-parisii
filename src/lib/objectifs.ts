import { z } from "zod";

export const DAY_MS = 86_400_000;
export const TARGET_CAPS = 100;
export const TARGET_REVENUE_CENTS = 450_000;

export type ObjOrder = { created_at: string; shipped_at: string | null; environment: string; quantity: number; amount_total: number; shipping_amount: number; status: string; hors_stock: boolean };
export type Status = "atteint" | "en_bonne_voie" | "a_surveiller";

export const filterOrders = <T extends { environment: string }>(orders: T[], includeTest: boolean) =>
  includeTest ? orders : orders.filter((o) => o.environment === "live");

const day = (d: string) => new Date(`${d}T00:00:00Z`).getTime();

/** Cibles de ventes cumulées en ligne droite entre lancement et date cible. */
export function expectedSales(launch: string, target: string, now: number, goal = TARGET_CAPS): number {
  const span = day(target) - day(launch);
  const t = Math.min(Math.max(now - day(launch), 0), span);
  return span > 0 ? (goal * t) / span : goal;
}

export function paceStatus(sold: number, expected: number): "En avance" | "Dans les temps" | "En retard" {
  if (expected <= 0) return sold > 0 ? "En avance" : "Dans les temps";
  const r = sold / expected;
  if (r > 1.1) return "En avance";
  if (r >= 0.9) return "Dans les temps";
  return "En retard";
}

/** Date estimée d'épuisement au rythme réel depuis le lancement, ou null sans vente. */
export function estimatedSellOut(sold: number, launch: string, now: number, goal = TARGET_CAPS): Date | null {
  const elapsed = now - day(launch);
  if (sold <= 0 || elapsed <= 0) return null;
  if (sold >= goal) return new Date(now);
  return new Date(day(launch) + (elapsed * goal) / sold);
}

export function shippingStats<T extends ObjOrder>(orders: T[], now: number) {
  const shipped = orders.filter((o) => o.shipped_at);
  const delays = shipped.map((o) => (new Date(o.shipped_at!).getTime() - new Date(o.created_at).getTime()) / 3_600_000);
  const within = delays.filter((h) => h < 72).length;
  const pending = orders
    .filter((o) => !o.shipped_at && o.status === "a_expedier")
    .map((o) => ({ ...o, ageHours: (now - new Date(o.created_at).getTime()) / 3_600_000 }))
    .filter((o) => o.ageHours > 48);
  return {
    pctWithin72: shipped.length ? (within / shipped.length) * 100 : null,
    avgHours: delays.length ? delays.reduce((a, b) => a + b, 0) / delays.length : null,
    late: pending.map((o) => ({ ...o, alert: o.ageHours > 72 })),
  };
}

export const conversionRate = (orders: number, visits: number) => (visits > 0 ? (orders / visits) * 100 : null);

export function median(values: number[]): number | null {
  if (!values.length) return null;
  const s = [...values].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
}

export function purchaseTestStats(tests: { reussi: boolean; duree_secondes: number }[]) {
  const pct = tests.length ? (tests.filter((t) => t.reussi).length / tests.length) * 100 : null;
  const med = median(tests.map((t) => t.duree_secondes));
  return { pct, median: med, reached: pct !== null && med !== null && pct >= 80 && med <= 180 };
}

export const revenueExShipping = (orders: ObjOrder[]) => orders.reduce((s, o) => s + Math.max(o.amount_total - o.shipping_amount, 0), 0);
export const soldCaps = (orders: ObjOrder[]) => orders.reduce((s, o) => s + o.quantity, 0);

export const progressStatus = (ratio: number, onTrack: boolean): Status => (ratio >= 1 ? "atteint" : onTrack ? "en_bonne_voie" : "a_surveiller");

/** Ventes cumulées par semaine depuis le lancement, avec la trajectoire cible. */
export function weeklySeries(orders: ObjOrder[], launch: string, target: string, now: number) {
  const start = day(launch);
  const end = Math.max(day(target), start + 7 * DAY_MS);
  const pts: { week: number; date: string; cumul: number | null; cible: number }[] = [];
  for (let t = start, w = 0; t <= end + 6 * DAY_MS; t += 7 * DAY_MS, w++) {
    const cut = Math.min(t, end);
    const cumul = cut <= now ? orders.filter((o) => new Date(o.created_at).getTime() <= cut + DAY_MS).reduce((s, o) => s + o.quantity, 0) : null;
    pts.push({ week: w, date: new Date(cut).toISOString().slice(0, 10), cumul, cible: expectedSales(launch, target, cut) });
    if (cut === end) break;
  }
  return pts;
}

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date invalide");
export const settingsSchema = z.object({ date_lancement: isoDate, date_cible: isoDate })
  .refine((v) => v.date_cible > v.date_lancement, { message: "La date cible doit suivre le lancement", path: ["date_cible"] });
export const weeklySchema = z.object({
  semaine: isoDate,
  visites: z.number().int().min(0).max(10_000_000),
  abonnes_instagram: z.number().int().min(0).max(100_000_000),
  part_instagram: z.number().min(0).max(100),
  retours_mois: z.number().int().min(0).max(100_000),
});
export const purchaseTestSchema = z.object({
  prenom: z.string().trim().min(1).max(80),
  date_test: isoDate,
  reussi: z.boolean(),
  duree_secondes: z.number().int().min(0).max(86_400),
  appareil: z.string().trim().max(80),
  remarque: z.string().trim().max(1000),
});

export const followersSchema = z.object({ abonnes: z.number().int().min(0).max(100_000_000) });

/** Most recent follower count between manual entries and weekly reports. */
export function latestFollowers(manual: { abonnes: number; releve_le: string }[], weekly: { abonnes_instagram: number; semaine: string }[]): { value: number; date: string } | null {
  const all = [
    ...manual.map((m) => ({ value: m.abonnes, date: m.releve_le, t: new Date(m.releve_le).getTime() })),
    ...weekly.map((w) => ({ value: w.abonnes_instagram, date: w.semaine, t: new Date(`${w.semaine}T00:00:00Z`).getTime() })),
  ];
  if (all.length === 0) return null;
  const best = all.reduce((a, b) => (b.t > a.t ? b : a));
  return { value: best.value, date: best.date };
}
