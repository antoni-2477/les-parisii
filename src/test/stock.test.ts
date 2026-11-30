import { describe, expect, it } from "vitest";
import { isSoldOut, maxPurchasable, stockCounter } from "@/lib/stock";
import { capProduct } from "@/lib/product";

describe("Série 01 stock", () => {
  it("starts at 100 and shows remaining / initial", () => expect(stockCounter({ initial: 100, sold: 37, remaining: 63 })).toBe("63 / 100"));
  it("is sold out at 0", () => expect(isSoldOut({ initial: 100, sold: 100, remaining: 0 })).toBe(true));
  it("is not sold out with 1 left", () => expect(isSoldOut({ initial: 100, sold: 99, remaining: 1 })).toBe(false));
  it("never lets a buyer pick more than what remains", () => expect(maxPurchasable({ initial: 100, sold: 98, remaining: 2 })).toBe(2));
  it("is labelled Série 01", () => expect(capProduct.series).toBe("01"));
});
