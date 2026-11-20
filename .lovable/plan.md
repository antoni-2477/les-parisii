# Abonnements Free / Pro avec Stripe

## Ce que vous obtiendrez
- Une page **/pricing** avec deux offres :
  - **Free** : 0 €/mois, 5 projets maximum
  - **Pro** : 15 €/mois, projets illimités + exports
- Dans l'espace membre (/dashboard) : votre offre actuelle, un bouton **Upgrade** qui ouvre le paiement Stripe, et un lien pour gérer ou résilier l'abonnement.
- L'accès Pro s'active automatiquement après le paiement et se coupe à la résiliation ou en cas d'échec de paiement.

## Paiements
- J'utilise les paiements Stripe intégrés à Lovable : vous n'avez pas besoin de compte Stripe ni de clé pour démarrer.
- Un environnement de test est créé tout de suite : vous pourrez payer avec une carte de test, sans argent réel. Pour encaisser de vrais paiements, il faudra ensuite réclamer le compte Stripe.
- Stripe s'occupera de la TVA, de la fraude, des litiges et du support sur les transactions (+3,5 % par transaction). Ce réglage pourra être modifié plus tard.

## Point à noter
Le site ne gère pas encore de « projets ». J'ajoute une liste de projets simple dans l'espace membre (créer, voir, supprimer) pour que la limite de 5 projets s'applique vraiment. Les exports seront un bouton réservé aux membres Pro (export de la liste de projets en fichier CSV).

## Étapes
1. Activer les paiements Stripe (une fenêtre de validation s'affichera).
2. Créer le produit « Pro » à 15 €/mois.
3. Base de données : table des abonnements (lecture seule pour chaque membre, écriture réservée au serveur) et table des projets, avec la limite de 5 projets côté serveur pour les comptes gratuits.
4. Page /pricing, bouton Upgrade et gestion de l'abonnement dans le dashboard.
5. Réception des notifications Stripe pour activer ou désactiver l'accès Pro.
6. Test complet en mode test : inscription, 5 projets, blocage du 6e, passage en Pro, export.

## Détails techniques
- Stripe intégré (`enable_stripe_payments`), `managed_payments` sur la session Checkout en mode abonnement, code fiscal SaaS sur le produit.
- Tables `subscriptions` (user_id, status, price_id, current_period_end, stripe ids) et `projects` (user_id, name), RLS par `auth.uid()`, GRANT explicites ; trigger qui bloque le 6e projet sans abonnement actif.
- Server functions avec `requireSupabaseAuth` pour la création de session Checkout et du portail client ; webhook sous `/api/public/stripe-webhook` avec vérification de signature, mise à jour via le client admin.
- Tests : limite de 5 projets, prix Pro 15 €.
