import { describe, expect, it } from "vitest";
import { followersSchema, latestFollowers, conversionRate, estimatedSellOut, expectedSales, filterOrders, median, paceStatus, purchaseTestStats, purchaseTestSchema, revenueExShipping, settingsSchema, shippingStats, weeklySchema, type ObjOrder } from "@/lib/objectifs";

const at = (d: string) => new Date(d).getTime();
const o = (p: Partial<ObjOrder>): ObjOrder => ({ created_at: "2027-01-01T10:00:00Z", shipped_at: null, environment: "live", quantity: 1, amount_total: 4990, shipping_amount: 490, status: "a_expedier", hors_stock: false, ...p });

describe("rythme", () => {
  it("trajectoire en ligne droite de 0 à 100", () => {
    expect(expectedSales("2026-12-31", "2027-03-31", at("2026-12-31T00:00:00Z"))).toBe(0);
    expect(expectedSales("2026-12-31", "2027-03-31", at("2027-03-31T00:00:00Z"))).toBe(100);
    expect(expectedSales("2026-12-31", "2027-03-31", at("2027-01-30T00:00:00Z"))).toBeCloseTo(33.3, 1);
  });
  it("statut en avance / dans les temps / en retard", () => {
    expect(paceStatus(40, 33)).toBe("En avance");
    expect(paceStatus(33, 33)).toBe("Dans les temps");
    expect(paceStatus(20, 33)).toBe("En retard");
  });
  it("épuisement estimé au rythme actuel", () => {
    const d = estimatedSellOut(50, "2026-12-31", at("2027-01-30T00:00:00Z"));
    expect(d?.toISOString().slice(0, 10)).toBe("2027-03-01");
    expect(estimatedSellOut(0, "2026-12-31", at("2027-01-30T00:00:00Z"))).toBeNull();
  });
});

describe("expédition", () => {
  it("part sous 72 h, délai moyen et alertes", () => {
    const now = at("2027-01-10T10:00:00Z");
    const s = shippingStats([
      o({ shipped_at: "2027-01-02T10:00:00Z", status: "expediee" }),
      o({ shipped_at: "2027-01-05T10:00:00Z", status: "expediee" }),
      o({ created_at: "2027-01-08T08:00:00Z" }),
      o({ created_at: "2027-01-06T10:00:00Z" }),
      o({ created_at: "2027-01-10T00:00:00Z" }),
    ], now);
    expect(s.pctWithin72).toBe(50);
    expect(s.avgHours).toBe(60);
    expect(s.late).toHaveLength(2);
    expect(s.late.map((l) => l.alert)).toEqual([false, true]);
  });
});

describe("conversion, médiane, tests", () => {
  it("conversion = commandes / visites", () => { expect(conversionRate(10, 500)).toBe(2); expect(conversionRate(1, 0)).toBeNull(); });
  it("médiane", () => { expect(median([200, 100, 300])).toBe(200); expect(median([100, 200])).toBe(150); expect(median([])).toBeNull(); });
  it("objectif achat atteint seulement à 80 % et 3 min", () => {
    const ok = Array.from({ length: 5 }, (_, i) => ({ reussi: i < 4, duree_secondes: 170 }));
    expect(purchaseTestStats(ok).reached).toBe(true);
    expect(purchaseTestStats(ok.map((t) => ({ ...t, duree_secondes: 200 }))).reached).toBe(false);
    expect(purchaseTestStats([{ reussi: true, duree_secondes: 60 }, { reussi: false, duree_secondes: 60 }]).reached).toBe(false);
  });
});

describe("commandes", () => {
  it("exclut les commandes de test par défaut", () => {
    const list = [o({}), o({ environment: "sandbox" })];
    expect(filterOrders(list, false)).toHaveLength(1);
    expect(filterOrders(list, true)).toHaveLength(2);
  });
  it("chiffre d'affaires hors livraison", () => { expect(revenueExShipping([o({}), o({ shipping_amount: 0 })])).toBe(4500 + 4990); });
});

describe("validation", () => {
  it("refuse négatifs et pourcentages hors bornes", () => {
    const base = { semaine: "2027-01-04", visites: 10, abonnes_instagram: 5, part_instagram: 30, retours_mois: 0 };
    expect(weeklySchema.safeParse(base).success).toBe(true);
    expect(weeklySchema.safeParse({ ...base, visites: -1 }).success).toBe(false);
    expect(weeklySchema.safeParse({ ...base, part_instagram: 101 }).success).toBe(false);
    expect(purchaseTestSchema.safeParse({ prenom: "Léa", date_test: "2027-01-04", reussi: true, duree_secondes: -5, appareil: "", remarque: "" }).success).toBe(false);
    expect(settingsSchema.safeParse({ date_lancement: "2027-03-31", date_cible: "2026-12-31" }).success).toBe(false);
  });
});

describe("latestFollowers", () => {
  it("returns null without any reading", () => expect(latestFollowers([], [])).toBeNull());
  it("uses manual entry alone", () => expect(latestFollowers([{ abonnes: 120, releve_le: "2027-01-05T10:00:00Z" }], [])).toEqual({ value: 120, date: "2027-01-05T10:00:00Z" }));
  it("falls back to weekly report", () => expect(latestFollowers([], [{ abonnes_instagram: 80, semaine: "2027-01-01" }])?.value).toBe(80));
  it("most recent wins", () => {
    expect(latestFollowers([{ abonnes: 120, releve_le: "2027-01-05T10:00:00Z" }], [{ abonnes_instagram: 150, semaine: "2027-01-08" }])?.value).toBe(150);
    expect(latestFollowers([{ abonnes: 200, releve_le: "2027-01-09T10:00:00Z" }], [{ abonnes_instagram: 150, semaine: "2027-01-08" }])?.value).toBe(200);
  });
  it("rejects negative or decimal counts", () => {
    expect(followersSchema.safeParse({ abonnes: -1 }).success).toBe(false);
    expect(followersSchema.safeParse({ abonnes: 1.5 }).success).toBe(false);
    expect(followersSchema.safeParse({ abonnes: 0 }).success).toBe(true);
  });
});
