# Liste d'attente « Me prévenir des prochaines séries »

## Ce qui existe aujourd'hui
- Aucune case à cocher, aucune gestion de stock et aucune page d'administration n'existent encore sur le site.

## Ce que vous obtiendrez
- Sur la page La Casquette, sous la quantité : une case **« Me prévenir des prochaines séries »**, décochée par défaut.
- Si elle est cochée et que le paiement aboutit, l'email saisi au paiement est ajouté à la liste d'attente (uniquement après un paiement réussi).
- Quand la casquette est **épuisée** : le bouton d'achat est remplacé par « Épuisé » et un petit formulaire email seul « Me prévenir ».
- Un même email n'est jamais enregistré deux fois (majuscules/espaces ignorés) ; le visiteur voit le même message de confirmation dans tous les cas.
- Chaque inscription est horodatée et note sa provenance (achat ou formulaire).
- Nouvelle page **Administration** (dans l'espace connecté, réservée aux administrateurs) : nombre d'inscrits et bouton **« Exporter en CSV »** (email, date d'inscription, provenance).
- RGPD : chaque inscrit reçoit un lien personnel de désinscription ; une page « Vous êtes désinscrit » le retire de la liste. Ce lien sera prêt à être mis dans les futurs emails (l'envoi d'emails lui-même n'est pas construit maintenant : il faudra un domaine email vérifié).

## Stock
- Stock de départ : **100 casquettes**. Une quantité gérée dans la base, modifiable depuis la page Administration ; elle baisse automatiquement à chaque commande payée. À 0, la page passe en « Épuisé ».

## Détails techniques
- Table `liste_attente` : id, email (unique sur `lower(trim(email))`), source (`achat`|`formulaire`), created_at, unsubscribe_token (uuid unique). Accès service_role uniquement, RLS sans politique publique ; insertion via `ON CONFLICT DO NOTHING`.
- Table `stock` (une ligne : produit, quantité) ; lecture publique de la quantité via server function ; décrément dans le webhook `checkout.session.completed`.
- Rôles : enum `app_role`, table `user_roles`, fonction `has_role` ; server functions admin (compte, export CSV, modification du stock) vérifiant le rôle admin côté serveur. Vous serez défini comme administrateur avec votre email de connexion.
- Case transmise à `createCheckoutSession` → `metadata.notify = "1"` ; le webhook lit `customer_details.email` et insère.
- Formulaire épuisé : server function validée par zod (email ≤ 255), avec limite simple anti-abus.
- Route publique `/desinscription?token=…` (exclue du sitemap) supprimant la ligne par jeton.
- Tests : doublons d'email, inscription seulement si case cochée et paiement réussi, décrément du stock.
