import { describe, expect, it } from "vitest";
import { contactNotificationEmail, contactSchema, isSpam } from "@/lib/contact";

const base = { prenom: "Léa", email: " Lea@Mail.FR ", sujet: "autre", message: "Bonjour, une question." };

describe("contact form", () => {
  it("accepts a valid message and normalizes the email", () => expect(contactSchema.parse(base).email).toBe("lea@mail.fr"));
  it("carries the form language for localized errors", () => {
    expect(contactSchema.parse({ ...base, lang: "en" }).lang).toBe("en");
    expect(() => contactSchema.parse({ ...base, lang: "de" })).toThrow();
  });
  it("rejects an unknown subject", () => expect(() => contactSchema.parse({ ...base, sujet: "pub" })).toThrow());
  it("rejects an invalid email", () => expect(() => contactSchema.parse({ ...base, email: "nope" })).toThrow());
  it("keeps the order number only for 'Ma commande'", () => {
    expect(contactSchema.parse({ ...base, sujet: "commande", numeroCommande: "LP-0037" }).numeroCommande).toBe("LP-0037");
    expect(contactSchema.parse({ ...base, sujet: "retour", numeroCommande: "LP-0037" }).numeroCommande).toBeUndefined();
  });
  it("flags a filled honeypot as spam", () => {
    expect(isSpam({ website: "http://x" })).toBe(true);
    expect(isSpam({ website: "" })).toBe(false);
  });
  it("escapes user content in the notification", () => {
    const { html } = contactNotificationEmail({ prenom: "<b>x</b>", email: "a@b.fr", sujet: "autre", message: "<script>" });
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
  });
});
