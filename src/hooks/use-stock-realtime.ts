import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { capProduct } from "@/lib/product";
import type { StockInfo } from "@/lib/stock";

/** Keeps the ["stock"] query in sync with live stock updates. */
export function useStockRealtime() {
  const qc = useQueryClient();
  useEffect(() => {
    let subscribedOnce = false;
    const channel = supabase
      .channel(`stock-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "stock", filter: `product_id=eq.${capProduct.productId}` }, (payload) => {
        const r = payload.new as { quantity: number; initial_quantity: number; sold: number };
        qc.setQueryData<StockInfo>(["stock"], { initial: r.initial_quantity, sold: r.sold, remaining: r.quantity });
      })
      .subscribe((status) => {
        if (status !== "SUBSCRIBED") return;
        if (subscribedOnce) void qc.invalidateQueries({ queryKey: ["stock"] });
        subscribedOnce = true;
      });
    return () => { void supabase.removeChannel(channel); };
  }, [qc]);
}
