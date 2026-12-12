import { describe, it, expect, vi, beforeEach } from "vitest";
import { waitlistSignupSchema } from "@/lib/waitlist";
const mocks = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { rpc: mocks.rpc } }));
import { addToWaitlist } from "@/lib/waitlist.server";
beforeEach(() => mocks.rpc.mockReset());
describe("newsletter", () => {
  it("accepts newsletter and defaults old callers to formulaire", () => {
    expect(waitlistSignupSchema.parse({ email: " A@EXAMPLE.COM ", source: "newsletter" })).toEqual({ email: "a@example.com", source: "newsletter" });
    expect(waitlistSignupSchema.parse({ email: "a@example.com" }).source).toBe("formulaire");
    expect(waitlistSignupSchema.safeParse({ email: "a@example.com", source: "achat" }).success).toBe(false);
  });
  it("rejects invalid email and honeypot", () => {
    expect(waitlistSignupSchema.safeParse({ email: "invalid", source: "newsletter" }).success).toBe(false);
    expect(waitlistSignupSchema.safeParse({ email: "a@example.com", website: "bot" }).success).toBe(false);
  });
  it("passes the normalized email, newsletter source and language to atomic double opt-in", async () => {
    mocks.rpc.mockResolvedValue({ data: [{ subscriber_id: "one", subscriber_email: "a@example.com", confirm_token: "confirm", unsub_token: "unsub", send_confirmation: true, confirmed: false }], error: null });
    expect(await addToWaitlist(" A@EXAMPLE.COM ", "newsletter", "en")).toMatchObject({ sendConfirmation: true, confirmed: false });
    expect(mocks.rpc).toHaveBeenCalledWith("join_waitlist", { _email: "a@example.com", _source: "newsletter", _lang: "en" });
  });
  it("does not resend a confirmation for a deduplicated signup", async () => {
    mocks.rpc.mockResolvedValue({ data: [{ subscriber_id: "one", subscriber_email: "a@example.com", confirm_token: "confirm", unsub_token: "unsub", send_confirmation: false, confirmed: false }], error: null });
    expect((await addToWaitlist("a@example.com", "newsletter")).sendConfirmation).toBe(false);
  });
});
