# Les Parisii — Rapport d'audit de sécurité

12 décembre 2026 · Antoni Bellanger · complété les 13 et 15 décembre 2026

Audit réalisé avec Claude (Anthropic) sur le dépôt GitHub, la base Supabase et la configuration Vercel. Version archivée dans le dépôt : docs/AUDIT-SECURITE.md.

## Synthèse

Audit approfondi du 12 décembre, 18 h : aucune faille critique, et tout ce qui dépend du code et de la base est corrigé. Il reste 1 point moyen (deux réglages de compte à faire par Antoni), 1 point faible volontairement en attente (CSP en observation) et 2 points d'information.

- **Périmètre :** tout le projet en production. Le repo GitHub antoni-2477/les-parisii au commit eadf3ce, la base Supabase « database les parisii » (tables, droits, fonctions, tâche planifiée, stockage), la configuration Vercel, l'IA (API Claude) et l'agent de veille hebdomadaire.
- **Méthode :** relecture des fonctions serveur, du webhook Stripe, de la page de confirmation, de vercel.json et des en-têtes posés par le serveur, des fichiers .env, de package.json et des tests ajoutés ; contrôle direct dans la base des politiques RLS, des droits par table et par colonne, des 10 fonctions et de la tâche de purge ; analyseur de sécurité Supabase ; relecture des consignes de l'agent de veille.
- **Historique, le 12 décembre :** audit initial le matin (base Lovable Cloud) ; corrections l'après-midi au passage sur Supabase et Vercel ; deuxième audit à 17 h 40 (8 constats) ; corrections par Lovable et sur l'agent de veille ; audit approfondi à 18 h.
- **Hors périmètre :** le site en ligne n'a pas été attaqué (c'est l'objet de la QA Playwright), ni les dépendances npm.

## Points forts

- **RLS sur les 7 tables, droits publics au minimum.** Aucun droit pour les visiteurs sur commandes, liste d'attente, messages et limitations ; seules 4 colonnes du compteur de stock sont lisibles par tous, et un utilisateur connecté ne lit que sa propre ligne de rôle.
- **Fonctions sensibles fermées.** Les 9 fonctions du schéma public ne sont exécutables que par le serveur ou par un trigger, avec un search\_path fixé ; la fonction de limitation refuse toute action ou empreinte d'IP mal formée.
- **Stockage privé.** Le seul bucket (site-media) est privé et sans politique d'accès : seul le serveur y lit les images.
- **Contrôle admin sur chaque action sensible.** Les 9 fonctions d'administration vérifient le jeton puis lisent le rôle admin sous RLS ; un seul compte admin existe.
- **Formulaires protégés.** Limitation par IP hachée : 5 messages, 5 inscriptions, 20 paiements et 30 brouillons IA par heure ; champ piège contre les robots ; liste d'attente en double opt-in avec jetons aléatoires.
- **Paiement verrouillé.** Signature Stripe vérifiée, environnement test ou réel contrôlé sur chaque événement, adresse de retour fixée par le serveur, stock décrémenté de façon atomique, commande unique par session Stripe.
- **IA encadrée.** Clé Anthropic côté serveur uniquement ; message du client isolé entre balises et échappé (test dédié contre l'injection de prompt) ; brouillon vérifié automatiquement ; rien ne part sans clic sur « Envoyer ».
- **Aucun secret dans le repo, aucun intermédiaire.** Les fichiers .env ne contiennent que des clés publiques (Supabase publishable, Stripe pk\_test) ; Stripe, Resend, Supabase et Anthropic sont appelés en direct avec des clés stockées dans Vercel.
- **En-têtes de sécurité** posés à la fois par vercel.json et par le serveur : anti-iframe, nosniff, Referrer-Policy, Permissions-Policy limitée au paiement Stripe.
- **Tests automatisés (85 au dernier comptage)**, dont la limitation, le double opt-in, l'adresse de retour, les en-têtes et l'injection de prompt.
- **Données personnelles réduites au minimum.** La page de confirmation n'affiche que prénom, code postal et ville pendant 24 h ; une purge nocturne efface les messages, adresses et inscriptions non confirmées une fois leur durée de conservation passée.

## Constats et recommandations

4 constats restent ouverts ; aucun ne dépend plus du code ni de la base.

| # | Gravité | Constat | Risque | Recommandation |
| --- | --- | --- | --- | --- |
| 1 | Moyenne | Le rôle admin est donné à tout compte confirmé avec contact@lesparisii.com. La protection contre les mots de passe divulgués est toujours désactivée (analyseur Supabase, 12 décembre 18 h) ; la double authentification de la boîte Gandi n'est pas vérifiable d'ici. | Qui prend la boîte Gandi ou devine le mot de passe devient admin : commandes, adresses, stock. | Toujours signalée désactivée le 12 décembre à 18 h 05 : cette protection n'est pas incluse dans l'offre gratuite de Supabase (offre Pro et au-dessus). Sur l'offre gratuite, compenser par un mot de passe admin long et unique et la double authentification sur Gandi. |
| 2 | Faible | La CSP est en mode observation et autorise les scripts en ligne ; la session Supabase est gardée dans le navigateur. | Une faille d'injection de script permettrait de voler la session de l'admin. | Choix volontaire pour ne pas casser Stripe : passer la CSP en mode actif après quelques jours sans blocage, puis retirer 'unsafe-inline' si possible. |
| 3 | Info | Le code utilise désormais RATE\_LIMIT\_SECRET, avec un repli sur la clé service\_role tant que la variable manque. | Si la variable n'est pas définie dans Vercel, l'ancienne situation continue, avec un avertissement dans les logs. | Vérifier que RATE\_LIMIT\_SECRET existe dans Vercel (Production et Preview), puis redéployer. |
| 4 | Info | Les paiements sont encore en mode test (clés Stripe sk\_test et pk\_test). | Au passage en réel, une erreur de configuration (clé ou secret de webhook) bloquerait les commandes. | Le jour du lancement : clés live, nouveau webhook et son secret dans Vercel, puis un achat réel de bout en bout. Le code refuse déjà un mélange test et réel. |

**Corrigé et vérifié depuis le deuxième audit :** page de confirmation réduite au prénom, au code postal et à la ville, refusée après 24 h et limitée à 30 consultations par heure et par IP ; erreurs Stripe remplacées par un message générique, détail dans les logs ; table users, schéma private, dossier src/integrations/lovable et SDK @lovable.dev/cloud-auth-js supprimés ; secret dédié à la limitation ; purge automatique chaque nuit (messages après 2 ans, adresse et email des commandes 2 ans après expédition, inscriptions non confirmées après 30 jours) ; consigne anti-injection ajoutée à l'agent de veille. Des tests couvrent chaque correction.

**Corrigé lors des audits précédents :** limitation des envois par IP, double opt-in, droits par défaut retirés (y compris TRUNCATE), has\_role fermé, adresse de retour Stripe fixée côté serveur, en-têtes de sécurité, IA protégée contre l'injection de prompt.

## Faille assumée : la table stock est lisible par tout le monde

La table stock a une politique RLS ouverte en lecture : tout visiteur, même non connecté, peut lire la ligne de la casquette. C'est un choix voulu, gardé en production.

- **Ce qui est ouvert :** la politique « Public reads cap counter » autorise la lecture (SELECT) aux rôles anon et authenticated, limitée à la ligne la\_casquette. Depuis les corrections, cette lecture est limitée à 4 colonnes (product\_id, initial\_quantity, quantity, sold). La table est aussi diffusée en temps réel (publication Realtime).
- **Pourquoi :** la fiche produit affiche « Plus que X casquettes » et le met à jour en direct pendant que la série 01 se vend. Sans cette lecture publique, le compteur ne pourrait pas suivre les ventes en temps réel.
- **Ce que ça expose :** le stock initial, les ventes et le restant ; les dates d'alerte de stock ne sont plus lisibles. Aucune donnée personnelle, rien qu'un concurrent ne puisse déduire en regardant la page.
- **Ce qui reste fermé :** aucune politique d'écriture. Le stock ne change que par les fonctions sell\_stock, sell\_stock\_numbered et claim\_stock\_alerts, exécutables par le seul serveur, et par l'admin via setStock.
- **Risque accepté :** quelqu'un peut suivre le rythme des ventes. Pour une série limitée de 100 pièces, c'est même un argument de vente.

## Plan de correction avant la soutenance

Il ne reste que des réglages de comptes à faire par Antoni, et la CSP à activer après observation.

**Fait :**

- [x] Limitation de débit et champ piège sur Bonjour, liste d'attente et paiement (point 1)
- [x] Double confirmation de l'inscription à la liste d'attente (point 2)
- [x] REVOKE des droits par défaut, has\_role fermé, adresse de retour fixée côté serveur, en-têtes de sécurité (points 4 à 7)
- [x] IA rebranchée sur l'API Claude, protégée contre l'injection de prompt et limitée à 30 brouillons par heure
- [x] Corrections du deuxième audit : page de confirmation, erreurs Stripe, nettoyage, secret dédié, purge automatique, consigne anti-injection de l'agent de veille

**À faire avant la soutenance :**

- [ ] Activer la double authentification sur la boîte Gandi contact@lesparisii.com (point 1, action d'Antoni)
- [ ] Activer la protection contre les mots de passe divulgués dans Supabase Auth (point 1, action d'Antoni)
- [ ] Vérifier que RATE\_LIMIT\_SECRET est bien défini dans Vercel, puis redéployer (point 3)
- [ ] Passer la CSP en mode actif après quelques jours sans blocage de Stripe (point 2)
- [ ] Au lancement : passer Stripe en mode réel et refaire un achat complet (point 4)
- [ ] Relancer la QA Playwright sur les-parisii.vercel.app

## Limites de l'audit

- Audit statique : lecture du code et contrôle de la base, sans attaque du site en ligne.
- En-têtes de sécurité vérifiés dans vercel.json, pas sur les réponses réelles de les-parisii.vercel.app.
- Dépendances npm non auditées (npm audit non lancé) : à exécuter sur le repo GitHub.
- Réglages Supabase Auth (durée des sessions, confirmation par email) non consultables depuis le code ; l'analyseur Supabase signale la protection contre les mots de passe divulgués comme inactive.
- Comptes externes (Stripe, Resend, Anthropic, Vercel, GitHub, Gandi) : leurs réglages de sécurité (double authentification, accès) ne sont pas visibles depuis le code et n'ont pas été contrôlés.

## Complément du 13 décembre

Contrôle des ajouts du 13 décembre : aucune nouvelle faille.

- **Tableau de bord des objectifs SMART :** 4 nouvelles tables (indicateurs\_hebdo, tests\_achat, objectifs\_reglages, abonnes\_instagram), RLS activée avec une politique qui refuse tout accès client, aucun droit pour les visiteurs ni les utilisateurs connectés ; lecture et écriture uniquement par des fonctions serveur qui vérifient le rôle admin. La base compte maintenant 10 tables, toutes sous RLS.
- **Relations ajoutées :** commandes → stock et messages\_contact → commandes, sans changement des droits.
- **Vercel Web Analytics et Speed Insights :** mesure anonyme et sans cookie. Mentionnés dans la politique de confidentialité FR/EN depuis le 13 décembre (point clos).
- **Analyseur Supabase :** seul avertissement restant, la protection contre les mots de passe divulgués, non disponible sur l'offre gratuite (constat 1).
- **Temps réel du tableau de bord des objectifs :** la page admin écoute les changements du stock via Supabase Realtime. Seule la table stock est diffusée (vérifié dans la publication Realtime), aucune table n'a été ouverte et la RLS reste active sur les 10 tables, sans accès pour les visiteurs.
- **Rapport archivé :** ce rapport est versé dans le dépôt GitHub sous docs/AUDIT-SECURITE.md (commit « M5 - Rapport d'audit de sécurité », 13 décembre), à la place de l'ancien fichier qui contenait la liste des corrections.
- **Dépôt GitHub rendu public (15 décembre) :** avant le changement, tout l'historique a été vérifié : aucune clé secrète (Anthropic, Stripe, Resend, webhook, clé de service Supabase) dans les fichiers ni dans les commits passés. Les fichiers .env suivis ne contiennent que des clés publiques (clé publishable Supabase, clé Stripe pk_test), faites pour être visibles dans le navigateur. La sécurité des données repose sur la RLS et les fonctions serveur, pas sur le secret du code.
- **Hébergement Vercel en offre Pro (15 décembre) :** l'offre gratuite Hobby est réservée à un usage personnel et non commercial ; le site vendant des casquettes, il passe en offre Pro. Point de vigilance : désactiver l'ajout automatique des auteurs de commits comme membres payants (Settings › Members).
