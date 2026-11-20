# Paiement de La Casquette Les Parisii

Le plan Free/Pro est abandonné : rien n'a été créé pour lui (ni offre, ni pages).

## Ce que vous obtiendrez
- Le produit **La Casquette Les Parisii** à **45 €**, paiement unique, créé dans les paiements.
- Le bouton **« Ajouter au panier »** de la page produit devient actif et ouvre le formulaire de paiement directement sur la page (choix de la quantité de 1 à 5).
- Le formulaire demande l'**adresse de livraison**, limitée à la **France**.
- Après le paiement : une page **« Merci pour votre commande »** qui reprend la commande (produit, quantité, montant, adresse de livraison) et rappelle l'expédition sous 48–72 h et les retours offerts sous 14 jours.
- Un bandeau discret signale que les paiements faits dans l'aperçu sont des tests.

## Taxes
Comme c'est un produit physique, la prise en charge complète des taxes n'est pas possible. Le paiement calculera et encaissera la TVA (+0,5 % par transaction). Les déclarations restent à votre charge.

## Livraison
Par défaut, la livraison est **offerte** (aucun frais ajouté aux 45 €). Si vous voulez des frais de port, dites-moi le montant.

## Détails techniques
- `create_product` : `la_casquette`, prix `la_casquette_unit` 4500 EUR, paiement unique, code fiscal vêtements/accessoires (txcd_30011000), quantité de 1 à 5.
- `src/lib/stripe.server.ts` (utilitaire passerelle), `src/lib/stripe.ts`, server function `createCheckoutSession` : `mode: "payment"`, `ui_mode: "embedded_page"`, `automatic_tax`, `shipping_address_collection: { allowed_countries: ["FR"] }`, `payment_intent_data.description`, `return_url` vers `/commande/confirmation?session_id={CHECKOUT_SESSION_ID}`.
- Route `/commande/confirmation` : server function qui lit la session par son identifiant (statut, montant, adresse) et l'affiche ; head() dédié.
- Webhook `/api/public/payments/webhook` avec vérification de signature (journalise les commandes payées ; pas de table de commandes pour l'instant).
- Prix (45 €) et quantité max ajoutés à `src/lib/product.ts` avec un test ; mise à jour de la règle AGENTS.md sur les boutons d'achat.
