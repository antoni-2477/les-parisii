# Apple Pay et Google Pay au paiement

## Mode d'intégration actuel
- Le site utilise **Stripe Checkout intégré à la page** (formulaire Stripe complet affiché sur La Casquette), pas le Payment Element.
- La session de paiement ne fixe **aucune liste de moyens de paiement** : Stripe choisit donc automatiquement les moyens proposés, Apple Pay et Google Pay compris. Il n'y a pas d'Express Checkout Element à ajouter : avec ce mode, les boutons Apple Pay / Google Pay apparaissent en haut du formulaire Stripe.
- Aucun changement de code nécessaire pour les activer ; stock et webhook restent intacts. Un paiement Apple Pay produit la même session payée qu'une carte, donc le même circuit (commande, numéro de série, stock, emails).

## Conditions d'affichage
- Apple Pay : Safari (iPhone, Mac) avec une carte dans Wallet. Google Pay : Chrome avec une carte enregistrée.
- Le domaine doit être déclaré dans Stripe pour Apple Pay : l'adresse publiée (hassle-free-ai-hub.lovable.app) et plus tard votre domaine (lesparisii.fr / lesparisii.com) une fois connecté. L'aperçu Lovable n'affichera pas forcément Apple Pay.
- Les moyens Apple Pay / Google Pay doivent être activés dans les réglages de paiement du compte Stripe (actifs par défaut).

## Ce que je ferai
1. Relire la création de session pour confirmer qu'aucun réglage ne restreint les moyens de paiement, et ajouter une courte règle dans AGENTS.md : ne jamais fixer `payment_method_types`.
2. Vérifier l'état de l'activation des paiements réels (étapes de mise en ligne).
3. Vous donner la liste exacte des domaines à déclarer et comment tester avec un iPhone sur le site publié.

## Détails techniques
- `src/utils/payments.functions.ts` : `ui_mode: "embedded_page"`, `automatic_tax`, sans `payment_method_types` → dynamic payment methods. Pas d'`ExpressCheckoutElement` (réservé au Payment Element / Checkout Elements).
- Enregistrement de domaine Apple Pay requis pour Checkout intégré (Payment method domains côté Stripe), en test et en live.
