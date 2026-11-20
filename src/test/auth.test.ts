import { describe, expect, it, vi } from "vitest";
import { safeDashboardRedirect } from "@/lib/auth";
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: { getUser: vi.fn() } } }));
import { supabase } from "@/integrations/supabase/client";
import { Route } from "@/routes/_authenticated/route";
import { AuthSessionMissingError } from "@supabase/supabase-js";

describe("Dashboard access", () => {
  it("redirects signed-out visitors to /login from all dashboard paths", async () => {
    vi.mocked(supabase.auth.getUser).mockResolvedValue({ data: { user: null }, error: new AuthSessionMissingError() });
    const guard = Route.options.beforeLoad;
    if (typeof guard !== "function") throw new Error("Missing guard");
    for (const href of ["/dashboard", "/dashboard/orders", "/dashboard/orders/123"]) {
      await expect(guard({ location: { href } } as Parameters<typeof guard>[0])).rejects.toMatchObject({ options: { to: "/login", search: { redirect: href } } });
    }
  });
  it("allows a validated user", async () => {
    vi.mocked(supabase.auth.getUser).mockResolvedValue({ data: { user: { id: "test-user" } }, error: null } as Awaited<ReturnType<typeof supabase.auth.getUser>>);
    const guard = Route.options.beforeLoad;
    if (typeof guard !== "function") throw new Error("Missing guard");
    await expect(guard({ location: { href: "/dashboard" } } as Parameters<typeof guard>[0])).resolves.toMatchObject({ user: { id: "test-user" } });
  });
  it("rejects external return URLs", () => {
    for (const path of ["https://evil.example", "//evil.example", "/\\evil.example", "/login", "/dashboard/../../login"]) expect(safeDashboardRedirect(path)).toBe("/dashboard");
    expect(safeDashboardRedirect("/dashboard/orders?status=paid")).toBe("/dashboard/orders?status=paid");
  });
});