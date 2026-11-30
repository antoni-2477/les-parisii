import { describe, expect, it } from "vitest";
import { canShip, shipSchema, shippedEmail, trackingUrl } from "@/lib/orders";

const id = "11111111-1111-4111-8111-111111111111";
describe("Shipping rules", () => {
  it("builds the carrier's tracking link", () => {
    expect(trackingUrl("colissimo", "6A12345678901")).toBe("https://www.laposte.fr/outils/suivre-vos-envois?code=6A12345678901");
    expect(trackingUrl("mondial_relay", "12345678")).toBe("https://www.mondialrelay.fr/suivi-de-colis/?numeroExpedition=12345678");
  });
  it("accepts only Colissimo or Mondial Relay and a 4–40 character tracking number", () => {
    expect(shipSchema.safeParse({ orderId: id, carrier: "colissimo", trackingNumber: " 6a1234 " }).data?.trackingNumber).toBe("6A1234");
    expect(shipSchema.safeParse({ orderId: id, carrier: "dhl", trackingNumber: "123456" }).success).toBe(false);
    expect(shipSchema.safeParse({ orderId: id, carrier: "colissimo", trackingNumber: "12" }).success).toBe(false);
    expect(shipSchema.safeParse({ orderId: id, carrier: "colissimo", trackingNumber: "12<script>" }).success).toBe(false);
  });
  it("ships an order only once", () => {
    expect(canShip("a_expedier")).toBe(true);
    expect(canShip("expediee")).toBe(false);
  });
  it("shipping email is titled 'Ta casquette est partie' and carries the tracking link", () => {
    const e = shippedEmail({ customerName: "Ana", quantity: 1, amountTotal: 4500, currency: "eur", address: [] }, "colissimo", "6A1234");
    expect(e.subject).toBe("Ta casquette est partie");
    expect(e.html).toContain("https://www.laposte.fr/outils/suivre-vos-envois?code=6A1234");
  });
});
