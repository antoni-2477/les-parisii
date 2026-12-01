# Livraison Les Parisii

## 1. Page « Livraison » (/livraison)
- Nouvelle page sobre noir et blanc, même mise en page que « Bonjour », avec le texte fourni mot pour mot.
- Adresse de contact : bonjour@lesparisii.com (le texte fourni dit « lesparizzi », traité comme une coquille).
- Lien « Livraison » dans le pied de page, page ajoutée au sitemap.

## 2. Tarifs dans le paiement
- Un seul fichier de configuration des livraisons : nom, prix, délai, transporteur associé.
  - Point relais Mondial Relay : 0 €, 3 à 5 jours ouvrés
  - À domicile avec Colissimo : 4,90 €, 2 jours ouvrés
- Le paiement propose ces deux options ; livraison limitée à la France (déjà le cas).

## 3. Enregistrement et suivi
- Chaque commande garde le mode de livraison choisi et le montant payé pour la livraison.
- Administration : mode de livraison affiché sur chaque commande ; le transporteur est présélectionné selon ce mode, donc le lien de suivi pointe vers le bon site.
- Email de confirmation : une ligne « Livraison : … (prix) » ajoutée, rien d’autre ne change.

## 4. Page produit
- Sous le prix : « Livraison offerte en point relais », lien vers /livraison.

Stock, webhook et autres emails inchangés, à part l’ajout du mode de livraison.

## Détails techniques
- `src/lib/shipping.ts` : `shippingOptions` (id, label, amountCents, minDays, maxDays, carrier) + helpers ; tests dans src/test.
- `payments.functions.ts` : `shipping_options` avec `shipping_rate_data` (fixed_amount EUR, delivery_estimate business_day) ; compatible `managed_payments`/tax déjà en place à vérifier.
- Migration : `commandes.shipping_method text` (nullable) et `shipping_amount integer not null default 0`.
- Webhook : lire `session.shipping_cost.amount_total` et le `shipping_rate` (display_name ou metadata `shipping_id`) à l’insertion.
- `orders.ts` : `confirmationEmail` reçoit le libellé livraison ; admin initialise `carrier` d’après `shipping_method`.
- Route `src/routes/livraison.tsx` avec `staticData.sitemap`.
