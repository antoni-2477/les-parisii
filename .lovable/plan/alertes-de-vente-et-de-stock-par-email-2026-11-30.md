# Alertes de vente et de stock par email

Toutes les alertes partent vers **contact@lesparisii.com** uniquement, depuis le même expéditeur Resend que les emails clients.

## Ce que vous recevrez
- **À chaque vente** : un email court, par exemple
  > Objet : Vente · Casquette 37 / 100
  > Camille · Paris · Casquette 37 / 100 · Reste 63.
- **Plus que 10 casquettes** : une seule alerte, la première fois que le stock descend à 10 ou moins (« Plus que 10 casquettes en stock »).
- **Stock à 0** : une seule alerte (« Série 01 épuisée »).
- Ces deux alertes ne repartent jamais en double, même si Stripe renvoie la même notification de paiement. Si vous remontez le stock depuis l'administration, elles pourront repartir pour le nouveau stock.
- Si un email d'alerte échoue, la vente et l'email du client ne sont pas bloqués.

## Détails techniques
- Migration : `stock` + `low_alert_sent_at timestamptz`, `empty_alert_sent_at timestamptz`. Le marquage se fait en une seule requête (`UPDATE ... WHERE quantity <= 10 AND low_alert_sent_at IS NULL RETURNING`) : un seul envoi possible même si deux ventes arrivent en même temps.
- `setInitialStock` remet les deux champs à null quand le restant repasse au-dessus du seuil.
- `src/lib/orders.ts` : constructeurs purs `saleAlertEmail`, `lowStockEmail`, `soldOutEmail` (valeurs échappées) ; `OWNER_EMAIL` et `LOW_STOCK_THRESHOLD = 10` dans `src/lib/product.ts`.
- Webhook : après `sellForOrder` (premier enregistrement seulement), envoi de l'email de vente (ville lue dans l'adresse Stripe), puis vérification des seuils ; clés d'idempotence par commande et par alerte.
- Tests : contenu de l'email de vente, seuil à 10, et pas de seconde alerte.
