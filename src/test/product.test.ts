import { describe, expect, it } from "vitest";
import { capProduct } from "@/lib/product";

describe("Confirmed cap details", () => {
  it("is 100 percent cotton", () => expect(capProduct.cottonPercent).toBe(100));
  it("ships within 48–72 hours", () => {
    expect(capProduct.dispatchMinHours).toBe(48);
    expect(capProduct.dispatchMaxHours).toBe(72);
  });
  it("accepts returns for 14 days", () => expect(capProduct.returnDays).toBe(14));
  it("leaves return shipping to the customer", () => expect(capProduct.returnShippingPaidByCustomer).toBe(true));
  it("costs 45 euros, one-time", () => {
    expect(capProduct.price).toBe(45);
    expect(capProduct.priceId).toBe("la_casquette_unit");
  });
  it("ships to France only", () => expect([...capProduct.shippingCountries]).toEqual(["FR"]));
});
