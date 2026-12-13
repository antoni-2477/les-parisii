# Tableau de bord des objectifs SMART

Nouvelle page admin `/dashboard/objectifs`, style de l'administration actuelle (fond crème, typographies du site). Le reste du site, le stock et les commandes ne changent pas.

## 1. Accès
- Page sous l'espace connecté existant ; liens « Objectifs » depuis Mon compte et Administration.
- Chaque lecture et écriture passe par une fonction serveur qui vérifie le rôle admin (même contrôle que les commandes). Rien n'est lisible par le public.

## 2. Réglages (haut de page)
- Date de lancement (défaut 31/12/2026) et date cible (31/03/2027), modifiables et enregistrées.
- Interrupteur « Inclure les commandes de test » (désactivé : seules les commandes live comptent).
- Compte à rebours en jours jusqu'à la date cible.

## 3. Objectif 3 — Écouler la série 01 (automatique)
- Casquettes vendues / 100 avec barre de progression.
- Chiffre d'affaires / 4 500 € **hors frais de livraison** (total payé moins frais de port enregistrés), mention affichée.
- Rythme vs trajectoire en ligne droite (≈ 33/mois) : « En avance », « Dans les temps » (écart ≤ 10 %), « En retard » ; date d'épuisement estimée au rythme actuel.
- Expédition : % expédiées en moins de 72 h, délai moyen, liste des commandes payées non expédiées depuis plus de 48 h (alerte au-delà de 72 h).
- Survente : nombre de commandes hors stock (objectif 0).
- Retours et réclamations (saisie manuelle) / nombre de commandes, objectif < 5 %.

## 4. Objectif 2 — Marque et Instagram (saisie hebdo)
- Abonnés / 1 000 ; visites / 5 000 (chiffre recopié depuis Vercel Web Analytics) ; conversion = commandes / visites (≥ 2 %) ; part Instagram (≥ 30 %), d'après le dernier relevé.
- Historique semaine par semaine des relevés.

## 5. Objectif 1 — Achat simple et rapide
- Tableau des tests : prénom, date, réussi sans aide, durée (min:s), appareil, remarque.
- % de réussite (≥ 80 %) et durée médiane (≤ 3 min), statut atteint / non atteint.

## 6. Saisie
- Formulaires « Relevé de la semaine » et « Ajouter un test d'achat », avec validation (pas de négatifs, % entre 0 et 100) côté serveur et en base.
- Suppression d'une ligne saisie par erreur.

## 7. Affichage
- 3 cartes en haut (chiffre clé, cible, barre, statut discret : atteint / en bonne voie / à surveiller).
- Graphique : ventes cumulées par semaine vs trajectoire de 100 ventes à la date cible.
- En bas : inscrits confirmés à la liste d'attente et messages Bonjour sans réponse.
- Mobile, clavier, contrastes AA, libellés en français.

## 8. Tests
- Vitest : rythme et statut, délai d'expédition, conversion, médiane, exclusion des commandes de test, validation.
- Playwright safe : `/dashboard/objectifs` sans connexion → page de connexion.
- Lancement de tous les tests, compte rendu final (fait, tables créées, non vérifié).

## Détails techniques
- Migration : tables `indicateurs_hebdo` (semaine date unique, visites, abonnes_instagram, part_instagram, retours_mois), `tests_achat` (prenom, date_test, reussi, duree_secondes, appareil, remarque), `objectifs_reglages` (une ligne : date_lancement, date_cible). CHECK sur les bornes (valeurs immuables), RLS activée sans politique, GRANT au seul service_role.
- `src/lib/objectifs.ts` : calculs purs testés ; `src/lib/objectifs.functions.ts` : fonctions serveur (auth + `assertAdmin`, client admin) ; route `src/routes/_authenticated/dashboard.objectifs.tsx`.
- Graphique en SVG simple (pas de nouvelle dépendance), avec texte alternatif.
