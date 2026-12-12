import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

type RoleClient = SupabaseClient<Database>;

/** Uses the caller's own RLS-scoped client; no SECURITY DEFINER RPC is callable here. */
export async function isAdmin(client: RoleClient, userId: string): Promise<boolean> {
  const { data, error } = await client
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("role", "admin")
    .maybeSingle();
  if (error) {
    console.error("Admin role read failed", error);
    return false;
  }
  return data?.role === "admin";
}

/** Throws unless the caller's own readable role row grants admin access. */
export async function assertAdmin(client: RoleClient, userId: string): Promise<void> {
  if (!(await isAdmin(client, userId))) throw new Error("Accès réservé aux administrateurs");
}
