import { beforeEach, describe, expect, it, vi } from "vitest";
import { OWNER_EMAIL, LOW_STOCK_THRESHOLD } from "@/lib/product";

const mocks = vi.hoisted(() => ({ send: vi.fn(), stock: vi.fn(), rpc: vi.fn() }));
vi.mock("@/lib/email.server", () => ({ sendEmail: mocks.send }));
vi.mock("@/lib/waitlist.server", () => ({ readStock: mocks.stock }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { rpc: mocks.rpc } }));
import { notifyOwnerOfSale } from "@/lib/owner-notifications.server";

const order = { id: "order-37", customer_name: "Camille Durand", series_start: 37, series_end: 37 };

beforeEach(() => {
  vi.resetAllMocks();
  mocks.send.mockResolvedValue(undefined);
  mocks.stock.mockResolvedValue({ initial: 100, sold: 37, remaining: 63 });
  mocks.rpc.mockResolvedValue({ data: [], error: null });
});

describe("Owner-only notifications", () => {
  it("sends each sale exclusively to contact@lesparisii.com with a stable deduplication key", async () => {
    await notifyOwnerOfSale(order, "Paris");
    expect(OWNER_EMAIL).toBe("contact@lesparisii.com");
    expect(mocks.send).toHaveBeenCalledWith("contact@lesparisii.com", "Vente · Casquette 37 / 100", expect.any(String), "owner-sale-order-37");
    expect(mocks.send).toHaveBeenCalledTimes(1);
  });
  it("sends the 10-stock alert only on the successful threshold claim", async () => {
    expect(LOW_STOCK_THRESHOLD).toBe(10);
    mocks.stock.mockResolvedValue({ initial: 100, sold: 90, remaining: 10 });
    mocks.rpc.mockResolvedValueOnce({ data: [{ alert_kind: "low", alert_key: "claim-10", remaining: 10 }], error: null });
    await notifyOwnerOfSale(order, "Paris");
    await notifyOwnerOfSale({ ...order, id: "order-91" }, "Lyon");
    expect(mocks.send.mock.calls.filter((c) => c[1] === "Plus que 10 casquettes en stock")).toHaveLength(1);
  });
  it("sends a single empty-stock alert when the RPC returns the claim once", async () => {
    mocks.stock.mockResolvedValue({ initial: 100, sold: 100, remaining: 0 });
    mocks.rpc.mockResolvedValueOnce({ data: [{ alert_kind: "empty", alert_key: "claim-0", remaining: 0 }], error: null });
    await notifyOwnerOfSale(order, "Paris");
    await notifyOwnerOfSale({ ...order, id: "order-100" }, "Paris");
    expect(mocks.send.mock.calls.filter((c) => c[1] === "Série 01 épuisée")).toHaveLength(1);
    expect(mocks.send.mock.calls.every((c) => c[0] === "contact@lesparisii.com")).toBe(true);
  });
  it("continues to threshold checks when the sale email fails", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    mocks.send.mockRejectedValueOnce(new Error("provider unavailable"));
    await expect(notifyOwnerOfSale(order, "Paris")).resolves.toBeUndefined();
    expect(mocks.rpc).toHaveBeenCalledWith("claim_stock_alerts", { _product: "la_casquette" });
    log.mockRestore();
  });
});