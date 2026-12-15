# Journal des modules — Les Parisii

Ce journal donne une lecture par module de l'historique du dépôt. Le dépôt compte 196 commits, réalisés entre le 18 novembre et le 13 décembre 2026.

## Pourquoi ce journal

La plupart des commits sont créés automatiquement par Lovable, qui les nomme lui-même : 115 d'entre eux s'appellent « Update plan », « Changes », « Fast Visual Edit » ou « Work in progress ». Ce sont des étapes intermédiaires (plan validé, puis modifications), pas des fonctionnalités distinctes. Les commits ci-dessous sont ceux qui portent une vraie étape du projet, classés selon les modules du pitch deck. Chaque lien ouvre le commit sur GitHub.

Les commits faits directement sur GitHub sont nommés par module (par exemple « M5 - Rapport d'audit de sécurité »).

## M0 · Démarrage

Création du projet dans Lovable et premier README.

| Date | Commit | Étape |
| --- | --- | --- |
| 18/11 | [08b3de5](https://github.com/antoni-2477/les-parisii/commit/08b3de5) | Projet créé par Lovable (modèle TanStack Start) |
| 19/11 | [b6b98b1](https://github.com/antoni-2477/les-parisii/commit/b6b98b1) | Premier README du projet |

## M1 · Les outils

Chaîne Photoshop › dbdiagram › Lovable › Supabase › GitHub › Vercel : le site sort de Lovable et tourne sur mes propres services.

| Date | Commit | Étape |
| --- | --- | --- |
| 12/12 | [4ea0391](https://github.com/antoni-2477/les-parisii/commit/4ea0391) | Connexion à mon projet Supabase « database les parisii » |
| 12/12 | [3729f23](https://github.com/antoni-2477/les-parisii/commit/3729f23) | Le site utilise désormais cette base externe |
| 12/12 | [4232eaf](https://github.com/antoni-2477/les-parisii/commit/4232eaf) | Préparation de Vercel : Stripe en direct, plus aucun service Lovable à l'exécution |

## M2 · Les données

Tables, relations, authentification et sécurité de la base.

| Date | Commit | Étape |
| --- | --- | --- |
| 20/11 | [4ea3c31](https://github.com/antoni-2477/les-parisii/commit/4ea3c31) | Première table et base de données |
| 20/11 | [00137e7](https://github.com/antoni-2477/les-parisii/commit/00137e7) | Comptes vérifiés, connexion Google, espace client protégé |
| 30/11 | [128e4fe](https://github.com/antoni-2477/les-parisii/commit/128e4fe) | Stock Série 01 : compteur en direct, vente atomique, pas de survente |
| 30/11 | [c7cab05](https://github.com/antoni-2477/les-parisii/commit/c7cab05) | Lecture publique limitée au seul compteur de stock |
| 12/12 | [401150a](https://github.com/antoni-2477/les-parisii/commit/401150a) | Formulaires sécurisés, double opt-in, droits Supabase resserrés |
| 12/12 | [40ca5cd](https://github.com/antoni-2477/les-parisii/commit/40ca5cd) | Relations entre les tables |
| 12/12 | [eadf3ce](https://github.com/antoni-2477/les-parisii/commit/eadf3ce) | Corrections issues de l'audit de sécurité (limitation, purge RGPD, erreurs génériques) |

## M3 · L'interface

Le site construit d'après ma maquette Photoshop, page par page.

| Date | Commit | Étape |
| --- | --- | --- |
| 19/11 | [152149b](https://github.com/antoni-2477/les-parisii/commit/152149b) | Page d'accueil d'après la maquette Photoshop |
| 19/11 | [285547b](https://github.com/antoni-2477/les-parisii/commit/285547b) | Logo dans l'en-tête, le pied de page et l'icône du site |
| 19/11 | [5a00dc5](https://github.com/antoni-2477/les-parisii/commit/5a00dc5) | Photo d'ouverture « Sami & Maëlle, ligne 7 » |
| 19/11 | [42db653](https://github.com/antoni-2477/les-parisii/commit/42db653) | Pied de page complet |
| 19/11 | [becaf71](https://github.com/antoni-2477/les-parisii/commit/becaf71) | Fiche produit avec galerie de 4 photos |
| 26/11 | [ead2c80](https://github.com/antoni-2477/les-parisii/commit/ead2c80) | Page Les Parisii |
| 28/11 | [18404f3](https://github.com/antoni-2477/les-parisii/commit/18404f3) | Page « Paris en cinq lettres » (le monogramme) |
| 28/11 | [4c8adad](https://github.com/antoni-2477/les-parisii/commit/4c8adad) | Page Manifeste |
| 01/12 | [7f8f7f0](https://github.com/antoni-2477/les-parisii/commit/7f8f7f0) | Page Bonjour : FAQ et formulaire de contact |
| 01/12 | [8edf67d](https://github.com/antoni-2477/les-parisii/commit/8edf67d) | Page Livraison et choix Mondial Relay / Colissimo |
| 01/12 | [e74e992](https://github.com/antoni-2477/les-parisii/commit/e74e992) | Version anglaise complète (FR/EN) |
| 13/12 | [6b51e29](https://github.com/antoni-2477/les-parisii/commit/6b51e29) | Encadré du compteur Série 01 sur la fiche produit |

## M4 · L'intelligence

Brouillons de réponse aux messages clients, via l'API Claude.

| Date | Commit | Étape |
| --- | --- | --- |
| 12/12 | [4a09f5d](https://github.com/antoni-2477/les-parisii/commit/4a09f5d) | Réponses assistées par l'IA dans l'administration |
| 12/12 | [4088ed0](https://github.com/antoni-2477/les-parisii/commit/4088ed0) | IA rebranchée sur l'API Claude d'Anthropic, clé côté serveur |
| 13/12 | [ad06e69](https://github.com/antoni-2477/les-parisii/commit/ad06e69) | Message clair et trace dans les logs si l'IA renvoie un brouillon vide |

## M4 · L'automatisation

De la vente à l'expédition sans saisie manuelle, déclenchée par le site.

| Date | Commit | Étape |
| --- | --- | --- |
| 20/11 | [48e4c0f](https://github.com/antoni-2477/les-parisii/commit/48e4c0f) | Paiement Stripe de la casquette et page de confirmation |
| 30/11 | [8c3c0e5](https://github.com/antoni-2477/les-parisii/commit/8c3c0e5) | Enregistrement des commandes, expédition, e-mails de confirmation et « Ta casquette est partie » |
| 30/11 | [f8b3052](https://github.com/antoni-2477/les-parisii/commit/f8b3052) | E-mail de confirmation avec numéro de commande et numéro dans la série |
| 30/11 | [e4541ab](https://github.com/antoni-2477/les-parisii/commit/e4541ab) | Alertes privées à chaque vente et aux seuils de stock |
| 30/11 | [ea2aa1d](https://github.com/antoni-2477/les-parisii/commit/ea2aa1d) | Liste d'attente, formulaire stock épuisé et export CSV |

## M5 · La mise en ligne

Vercel, tests, accessibilité, audit et conformité.

| Date | Commit | Étape |
| --- | --- | --- |
| 20/11 | [76175df](https://github.com/antoni-2477/les-parisii/commit/76175df) | Plan du site (sitemap.xml) et robots.txt |
| 12/12 | [7e846d6](https://github.com/antoni-2477/les-parisii/commit/7e846d6) | Tests Playwright de bout en bout sur GitHub Actions |
| 12/12 | [16f2d82](https://github.com/antoni-2477/les-parisii/commit/16f2d82) | Tests d'accessibilité et clavier, documentation |
| 12/12 | [d8df01b](https://github.com/antoni-2477/les-parisii/commit/d8df01b) | 88 tests réussis et résultats d'accessibilité consignés |
| 13/12 | [f36eb2a](https://github.com/antoni-2477/les-parisii/commit/f36eb2a) | Vercel Web Analytics |
| 13/12 | [e2e9747](https://github.com/antoni-2477/les-parisii/commit/e2e9747) | Vercel Speed Insights |
| 13/12 | [5e09c9f](https://github.com/antoni-2477/les-parisii/commit/5e09c9f) | Textes légaux FR/EN mis à jour pour la mesure d'audience |
| 13/12 | [94b46a6](https://github.com/antoni-2477/les-parisii/commit/94b46a6) | M5 - Rapport d'audit de sécurité |
| 13/12 | [af7fbab](https://github.com/antoni-2477/les-parisii/commit/af7fbab) | M6 - Journal des modules |
| 15/12 | [210cd1d](https://github.com/antoni-2477/les-parisii/commit/210cd1d) | M7 - Audit : dépôt public et Vercel Pro |
| 15/12 | [8d2c2f7](https://github.com/antoni-2477/les-parisii/commit/8d2c2f7) | M8 - README : hébergement Vercel Pro |

## M5 · Le pilotage

Tableau de bord des objectifs SMART dans l'espace admin.

| Date | Commit | Étape |
| --- | --- | --- |
| 13/12 | [111b3f5](https://github.com/antoni-2477/les-parisii/commit/111b3f5) | Tableau de bord des objectifs SMART |
| 13/12 | [a56c727](https://github.com/antoni-2477/les-parisii/commit/a56c727) | Saisie des abonnés Instagram |
| 13/12 | [4dc6c7a](https://github.com/antoni-2477/les-parisii/commit/4dc6c7a) | Mise à jour en temps réel et heure de la dernière mise à jour |

## Documents liés

- [README.md](../README.md) : présentation, installation, variables d'environnement
- [ERD.md](ERD.md) : schéma des tables et relations
- [ACCESSIBILITE.md](ACCESSIBILITE.md) : audits WCAG 2.1 AA et parcours clavier
- [AUDIT-SECURITE.md](AUDIT-SECURITE.md) : rapport d'audit de sécurité
