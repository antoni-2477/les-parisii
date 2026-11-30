# Stock de la Série 01

Une bonne partie existe déjà : une table de stock (100 casquettes aujourd'hui), le contrôle avant paiement, la baisse du stock uniquement après paiement confirmé par Stripe, et le formulaire de liste d'attente quand c'est épuisé. Ce plan complète ce qui manque.

## Ce que vous obtiendrez
- Le stock garde trois chiffres : **stock initial (100)**, **vendus**, **restants** (restants = initial − vendus, toujours cohérent).
- Le stock baisse seulement quand Stripe confirme le paiement, jamais au clic. La baisse se fait d'un seul coup en base : si deux clients se disputent la dernière casquette, un seul la retire du stock.
- Avant d'ouvrir le paiement, le site vérifie qu'il reste assez de casquettes ; sinon le paiement est bloqué avec un message simple.
- Sur la page produit, sous le prix, un compteur sobre : **« Série 01 · 63 / 100 »**, en petites capitales grises, sans rouge ni urgence.
- À 0 : le bouton devient **« Série 01 épuisée »** (désactivé), avec le formulaire de liste d'attente en dessous.
- Le compteur se met à jour tout seul, sans recharger la page, dès qu'une vente est confirmée.
- Page Administration : le stock affiche initial / vendus / restants ; modifier le stock initial reste possible.

## Cas limite
Si deux paiements sont validés pour la dernière casquette (sessions ouvertes en même temps), le second paiement est encaissé mais le stock ne descend pas sous 0 ; la commande apparaît dans l'administration marquée « hors stock » pour que vous puissiez rembourser ou livrer plus tard.

## Détails techniques
- Migration : `stock` gagne `initial_quantity int default 100` et `sold int default 0` (backfill sold = initial − quantity) ; `quantity` reste la colonne des restants.
- Nouvelle fonction `sell_stock(_product, _qty)` SECURITY DEFINER : `UPDATE ... SET sold = sold + _qty, quantity = quantity - _qty WHERE quantity >= _qty RETURNING quantity` (verrou de ligne = atomique) ; renvoie null si insuffisant. Webhook l'appelle sur `checkout.session.completed` / `async_payment_succeeded` (déjà au premier enregistrement de commande seulement) ; si null, la commande reçoit un indicateur `hors_stock` (colonne booléenne sur `commandes`).
- Temps réel : vue publique minimale `stock_public` (product_id, initial_quantity, quantity) en lecture anon, ou trigger `realtime.send` sur `stock` vers un canal public `stock:la_casquette` (skill cloud-realtime) ; le client lit la valeur initiale via `getStock` puis écoute le canal et met à jour le cache react-query `["stock"]`.
- `getStock` renvoie `{ initial, sold, remaining }` ; `CapCheckout` affiche le compteur et le libellé « Série 01 épuisée ».
- `capProduct.series = "01"` dans `src/lib/product.ts` ; test unitaire sur le formatage/l'état épuisé.
