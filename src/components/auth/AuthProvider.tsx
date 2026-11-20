import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

const AuthContext = createContext<{ user: User | null; loading: boolean; recovery: boolean }>({ user: null, loading: true, recovery: false });
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [recovery, setRecovery] = useState(false);
  const router = useRouter();
  const queryClient = useQueryClient();
  useEffect(() => {
    let active = true;
    const recoveryLink = new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery";
    const validate = async () => {
      const { data } = await supabase.auth.getUser();
      if (!active) return;
      setUser(data.user);
      setRecovery(Boolean(data.user && sessionStorage.getItem("parisii-recovery") === data.user.id));
      setLoading(false);
    };
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if ((event === "PASSWORD_RECOVERY" || (event === "INITIAL_SESSION" && recoveryLink)) && session?.user) sessionStorage.setItem("parisii-recovery", session.user.id);
      if (event === "SIGNED_OUT" || event === "USER_UPDATED") sessionStorage.removeItem("parisii-recovery");
      // Auth calls must run outside the auth listener's lock.
      setTimeout(() => {
        void validate();
        if (["SIGNED_IN", "SIGNED_OUT", "USER_UPDATED"].includes(event)) {
          void router.invalidate();
          if (event !== "SIGNED_OUT") void queryClient.invalidateQueries();
        }
      }, 0);
    });
    void validate();
    return () => { active = false; subscription.unsubscribe(); };
  }, [router, queryClient]);
  return <AuthContext.Provider value={{ user, loading, recovery }}>{children}</AuthContext.Provider>;
}