# Hébergement Vercel indépendant
- [x] Stripe direct, environnement issu du secret, signature unique, logique des commandes conservée.
- [x] Copier les 20 images originales dans le stockage Supabase privé pour les inclure dans la sortie Vercel.
- [x] Sélection Vercel conditionnelle et URL publique configurable, sans changement du design ni des textes.
- [x] 71 tests réussis, sortie Vercel compilée sous Node 22, 20 images identiques aux originaux, produit/stock/Google et refus de webhook contrôlés dans l’aperçu et la sortie Vercel sans secrets Lovable.
- [ ] Paiement réel de test et webhook de bout en bout : attend STRIPE_SECRET_KEY correctement nommé, le tarif Stripe et STRIPE_WEBHOOK_SECRET.
- [ ] Validation du site Vercel, connexion Google, réception des emails : attend le déploiement et les réglages du propriétaire.
