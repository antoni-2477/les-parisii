import { describe, expect, it } from "vitest";
import { buildReplyInput, buildReplyInstructions, checkDraft, replyEmailHtml, replySubject } from "@/lib/contact-reply";
import { assertAdmin } from "@/lib/admin.server";

const msg = { prenom: "Léa", sujet: "commande" as const, numero_commande: "LP-0037", message: "Où en est ma casquette ?" };

describe("AI reply instructions", () => {
  const ins = buildReplyInstructions(msg);
  it("requires tutoiement, the message language and the greeting/signature", () => {
    expect(ins).toContain("tutoie");
    expect(ins).toContain("langue du message reçu");
    expect(ins).toContain("Bonjour Léa,");
    expect(ins).toContain("Antoni — Les Parisii");
  });
  it("forbids inventing and asks for bracket placeholders", () => {
    expect(ins).toContain("N'invente JAMAIS");
    expect(ins).toContain("[numéro de suivi]");
  });
  it("gives the site facts", () => {
    for (const f of ["100 % coton", "Série 01", "45 €", "48 à 72 h", "offert", "4,90", "14 jours", "jamais remise en vente"]) expect(ins).toContain(f);
  });
  it("passes the order number", () => expect(buildReplyInput(msg)).toContain("LP-0037"));
});

describe("draft check", () => {
  const ok = "Bonjour Léa,\nTa casquette part sous 48 à 72 h. Tu recevras le suivi : [numéro de suivi].\nAntoni — Les Parisii";
  it("accepts a draft following the rules", () => expect(checkDraft(ok, "Léa")).toEqual([]));
  it("rejects stock phrases, vouvoiement and a missing signature", () => {
    expect(checkDraft("Bonjour Léa,\nNous accusons bonne réception de votre message, merci à vous. N'hésitez pas à revenir vers nous.", "Léa")).toEqual(expect.arrayContaining(["formule", "vouvoiement", "signature"]));
  });
});

describe("disabled AI generation", () => {
  it("leaves manual replies available without generating an AI draft", async () => {
    const { generateReplyDraft } = await import("@/lib/contact-reply.server");
    const result = await generateReplyDraft(msg);
    expect(result).toHaveProperty("error");
    expect(result).not.toHaveProperty("draft");
  });
});

describe("reply email", () => {
  it("uses Re : + subject", () => expect(replySubject("retour")).toBe("Re : Retour"));
  it("escapes the body", () => expect(replyEmailHtml("<script>")).toContain("&lt;script&gt;"));
});

describe("admin restriction", () => {
  const client = (v: boolean) => ({
    from: (table: string) => {
      expect(table).toBe("user_roles");
      return { select: () => ({ eq: () => ({ eq: () => ({ maybeSingle: async () => ({ data: v ? { role: "admin" } : null, error: null }) }) }) }) };
    },
  }) as never;
  it("refuses a non-admin", async () => await expect(assertAdmin(client(false), "u")).rejects.toThrow("administrateurs"));
  it("allows an admin", async () => await expect(assertAdmin(client(true), "u")).resolves.toBeUndefined());
});
