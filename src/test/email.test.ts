import { afterEach, describe, expect, it, vi } from "vitest";
import { sendEmail } from "@/lib/email.server";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("Resend direct API", () => {
  it("sends order emails directly to Resend from the verified sender", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubEnv("RESEND_API_KEY", "re_test_direct_api");
    vi.stubGlobal("fetch", fetchMock);

    await sendEmail("client@example.com", "Commande", "<p>Merci</p>", "order-1");

    expect(fetchMock).toHaveBeenCalledOnce();
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://api.resend.com/emails");
    const headers = new Headers(init.headers);
    expect(headers.get("Authorization")).toBe("Bearer re_test_direct_api");
    expect(headers.get("X-Connection-Api-Key")).toBeNull();
    expect(JSON.parse(String(init.body)).from).toBe("Les Parisii <contact@lesparisii.com>");
  });
});
