const clientToken = import.meta.env["VITE_PAYMENTS_CLIENT_TOKEN"] as string | undefined;

export function PaymentTestModeBanner() {
  if (clientToken?.startsWith("pk_live_")) return null;
  return (
    <div className="w-full border-b border-border bg-muted px-4 py-2 text-center text-sm text-muted-foreground">
      {clientToken ? "Les paiements effectués dans l’aperçu sont des tests, aucun argent réel n’est débité." : "Le paiement en ligne n’est pas encore activé pour le site publié."}
    </div>
  );
}
