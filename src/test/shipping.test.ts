import { describe, expect, it } from "vitest";
import { carrierForShipping, findShipping, shippingSummary, stripeShippingOptions } from "@/lib/shipping";

describe("livraison", () => {
  it("point relais Mondial Relay offert, 3 à 5 jours ouvrés", () => {
    expect(findShipping("mondial_relay")).toMatchObject({ amountCents: 0, minDays: 3, maxDays: 5 });
  });
  it("Colissimo à domicile 4,90 €, 2 jours ouvrés", () => {
    expect(findShipping("colissimo")).toMatchObject({ amountCents: 490, minDays: 2, maxDays: 2 });
  });
  it("le transporteur suit le mode de livraison", () => {
    expect(carrierForShipping("mondial_relay")).toBe("mondial_relay");
    expect(carrierForShipping("colissimo")).toBe("colissimo");
  });
  it("Stripe reçoit les deux tarifs en euros", () => {
    expect(stripeShippingOptions().map((o) => o.shipping_rate_data.fixed_amount.amount)).toEqual([0, 490]);
  });
  it("résumé lisible", () => {
    expect(shippingSummary("mondial_relay", 0)).toBe("Point relais Mondial Relay · offert");
    expect(shippingSummary(null, 0)).toBeNull();
  });
});
