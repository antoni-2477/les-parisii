import { describe, expect, it } from "vitest";
import { capProduct } from "@/lib/product";

describe("Confirmed cap details", () => {
  it("is 100 percent cotton", () => expect(capProduct.cottonPercent).toBe(100));
  it("ships within 48–72 hours", () => {
    expect(capProduct.dispatchMinHours).toBe(48);
    expect(capProduct.dispatchMaxHours).toBe(72);
  });
  it("offers free returns for 14 days", () => expect(capProduct.freeReturnDays).toBe(14));
});