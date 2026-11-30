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

import { confirmationEmail, firstName, formatOrderNumber, seriesLabel } from "@/lib/orders";
describe("Order confirmation", () => {
  it("numbers caps in the series: 'Casquette 37 / 100'", () => {
    expect(seriesLabel(37, 37, 100)).toBe("Casquette 37 / 100");
    expect(seriesLabel(37, 39, 100)).toBe("Casquettes 37–39 / 100");
  });
  it("formats the order number", () => expect(formatOrderNumber(37)).toBe("LP-0037"));
  it("greets by first name", () => {
    expect(firstName(" Camille Durand ")).toBe("Camille");
    expect(firstName(null)).toBeNull();
  });
  it("email carries first name, order number, series number, price, address and dispatch delay", () => {
    const e = confirmationEmail({ customerName: "Camille Durand", quantity: 1, amountTotal: 4500, currency: "eur", address: ["12 rue de Lancry", "75010 Paris"], orderNumber: 37, seriesStart: 37, seriesEnd: 37, seriesTotal: 100 });
    expect(e.subject).toBe("C'est payé · Casquette 37 / 100");
    for (const t of ["Salut Camille.", "LP-0037", "37 / 100", "45,00", "12 rue de Lancry", "48 à 72 h"]) expect(e.html).toContain(t);
  });
});
