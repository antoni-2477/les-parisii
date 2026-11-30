import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Download } from "lucide-react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authHead } from "@/lib/auth";
import { exportWaitlistCsv, getAdminOverview, setStock } from "@/lib/waitlist.functions";

export const Route = createFileRoute("/_authenticated/dashboard/admin")({ staticData: { sitemap: false },
  head: () => authHead("Administration", "Liste d'attente et stock Les Parisii."),
  component: Admin,
});

function Admin() {
  const overviewFn = useServerFn(getAdminOverview);
  const exportFn = useServerFn(exportWaitlistCsv);
  const stockFn = useServerFn(setStock);
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["admin-overview"], queryFn: () => overviewFn() });
  const [qty, setQty] = useState("");
  const exp = useMutation({ mutationFn: () => exportFn(), onSuccess: ({ csv }) => {
    const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = `liste-attente-${new Date().toISOString().slice(0, 10)}.csv`; a.click(); URL.revokeObjectURL(url);
  } });
  const st = useMutation({ mutationFn: (n: number) => stockFn({ data: { quantity: n } }), onSuccess: () => { setQty(""); void qc.invalidateQueries({ queryKey: ["admin-overview"] }); void qc.invalidateQueries({ queryKey: ["stock"] }); } });

  if (q.isPending) return <AuthLayout title="Administration"><p>Chargement…</p></AuthLayout>;
  if (q.isError) return <AuthLayout title="Administration"><p role="alert" className="text-destructive">Chargement impossible.</p></AuthLayout>;
  if (!q.data.isAdmin) return <AuthLayout title="Administration"><p>Cette page est réservée aux administrateurs.</p><Link to="/dashboard" className="mt-6 inline-block underline">Retour à mon compte</Link></AuthLayout>;
  return (
    <AuthLayout title="Administration">
      <div className="border-y border-border py-6">
        <p className="caption mb-2">Liste d'attente</p>
        <p className="text-4xl" data-testid="subscriber-count">{q.data.subscribers}</p>
        <p className="text-sm text-muted-foreground">inscrit{q.data.subscribers > 1 ? "s" : ""}</p>
        <Button onClick={() => exp.mutate()} disabled={exp.isPending} variant="outline" className="mt-4 h-11 w-full"><Download />Exporter en CSV</Button>
        {exp.isError && <p role="alert" className="mt-2 text-sm text-destructive">L'export a échoué.</p>}
      </div>
      <form className="border-b border-border py-6" onSubmit={(e) => { e.preventDefault(); const n = Number(qty); if (Number.isInteger(n) && n >= 0) st.mutate(n); }}>
        <p className="caption mb-2">Stock de la casquette</p>
        <p className="mb-3" data-testid="admin-stock">Initial {q.data.stock.initial} · Vendus {q.data.stock.sold} · Restants {q.data.stock.remaining}</p>
        <label htmlFor="stock-qty" className="text-sm text-muted-foreground">Nouveau stock initial</label>
        <div className="mt-2 flex gap-2"><Input id="stock-qty" type="number" min={0} value={qty} onChange={(e) => setQty(e.target.value)} /><Button type="submit" disabled={st.isPending || qty === ""}>Mettre à jour</Button></div>
        {st.isError && <p role="alert" className="mt-2 text-sm text-destructive">La mise à jour a échoué.</p>}
      </form>
      <Link to="/dashboard/commandes" className="mt-6 block underline">Voir les commandes</Link>
      <Link to="/dashboard" className="mt-3 inline-block underline">Retour à mon compte</Link>
    </AuthLayout>
  );
}
