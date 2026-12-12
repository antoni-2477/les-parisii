# Hébergement Vercel indépendant
- [x] Stripe direct, environnement issu du secret, signature unique, logique des commandes conservée.
- [x] Copier les 20 images originales dans le stockage Supabase privé pour les inclure dans la sortie Vercel.
- [x] Sélection Vercel conditionnelle et URL publique configurable, sans changement du design ni des textes.
- [x] 71 tests réussis, sortie Vercel compilée sous Node 22, 20 images identiques aux originaux, produit/stock/Google et refus de webhook contrôlés dans l’aperçu et la sortie Vercel sans secrets Lovable.
- [ ] Paiement réel de test et webhook de bout en bout : attend le tarif Stripe et STRIPE_WEBHOOK_SECRET.
- [ ] Validation du site Vercel, connexion Google, réception des emails dont le double opt-in et écran admin connecté : attend le déploiement et les réglages du propriétaire ; aucune session automatique n’est disponible pour ce Supabase externe.

# Corrections de sécurité
- [x] Ajouter les limitations par IP hachée et persistée dans Supabase pour Bonjour, liste d’attente et checkout (5/5/20 par heure).
- [x] Ajouter le double opt-in FR/EN, exclure les inscriptions en attente du compteur/export et conserver le consentement d’achat.
- [x] Poser les en-têtes de sécurité Vercel et la CSP en observation seulement.
- [x] Construire la returnUrl Stripe côté serveur depuis VITE_SITE_URL.
- [x] Remplacer has_role dans les contrôles admin et réserver les fonctions sensibles au service role/aux triggers.
- [x] Retirer les droits publics superflus et conserver uniquement le compteur de stock et les rôles personnels.
- [x] 85 tests réussis ; seuil de limitation, déduplication et consentement vérifiés en base ; compteur public et abonnement realtime vérifiés sans toucher au stock ni aux commandes.
- [ ] Privilèges par défaut du rôle interne supabase_admin : Supabase refuse leur modification ; les privilèges par défaut du rôle utilisé par les migrations du site sont fermés.

# Réactivation des brouillons IA
- [x] Remplacer la passerelle Lovable par le SDK Anthropic direct, avec consignes contre l’injection, une correction checkDraft et des erreurs françaises.
- [x] Ajouter la limitation ai_draft de 30 par heure en base et conserver l’envoi exclusivement manuel.
- [x] 95 tests réussis, types et compilation vérifiés ; ancienne passerelle et types générés supprimés.
- [ ] Appel Anthropic réel et écran admin connecté sur Vercel : attend ANTHROPIC_API_KEY et le déploiement ; aucune session automatique n’est disponible pour ce Supabase externe.

- [x] Audit sécurité n°2 (confirmation minimale, erreurs Stripe, RATE_LIMIT_SECRET, purge RGPD)
- [ ] Ajouter RATE_LIMIT_SECRET dans Vercel (attend le propriétaire)
- [x] Tests Playwright sur GitHub Actions

# Checklist qualité
- [x] Source newsletter et relations des tables par migration ; pages légales FR/EN, liens et consentement paiement.
- [x] Relations, newsletter et purge vérifiées par test transactionnel annulé.
- [x] 28 audits axe et 4 parcours clavier réussis, corrections sans changement de design.
- [x] docs/ERD.md, docs/ACCESSIBILITE.md et README remplacé ; audit copié à l’identique.
- [x] Suite safe : 88 réussis, 2 ignorés (stock non épuisé), aucun échec ; 105 Vitest réussis, compilation OK.
- [x] Corriger la TVA en FR/EN : FR10828381616.
