type RoleClient = { rpc: (fn: "has_role", args: { _user_id: string; _role: "admin" }) => PromiseLike<{ data: boolean | null }> };

/** Throws unless the caller (checked with their own client) has the admin role. */
export async function assertAdmin(client: RoleClient, userId: string) {
  const { data } = await client.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (!data) throw new Error("Accès réservé aux administrateurs");
}
