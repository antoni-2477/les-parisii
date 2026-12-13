# Saisie manuelle des abonnés Instagram

Aujourd'hui, le nombre d'abonnés de l'objectif 2 vient uniquement du « Relevé de la semaine » (table indicateurs_hebdo), saisi avec les visites et la part Instagram.

## Ce qui change pour toi
- Dans la section « Objectif 2 — Univers de marque et Instagram », un petit formulaire : champ « Abonnés Instagram » (nombre entier ≥ 0) et bouton « Enregistrer ».
- Chaque enregistrement est gardé avec sa date et son heure.
- La carte « Objectif 2 — Instagram » et l'indicateur « Abonnés Instagram » affichent la dernière valeur saisie, avec « Dernier relevé : 13 déc. 2026 ».
- Un court historique des saisies, avec suppression d'une ligne en cas d'erreur.
- Si aucune saisie manuelle n'existe encore, on reprend la valeur du dernier relevé hebdo (puis la plus récente des deux sources par date).
- Réservé aux admins ; design inchangé (mêmes champs et boutons que les autres formulaires).

## Détails techniques
- Migration : table `abonnes_instagram` (id, abonnes integer CHECK ≥ 0, releve_le timestamptz default now(), created_at), GRANT au service_role uniquement, RLS activée avec politique « No client access », comme les autres tables d'objectifs.
- `src/lib/objectifs.functions.ts` : `addFollowers` (zod entier ≥ 0, `assertAdmin`), lecture des 50 dernières saisies dans `getObjectifs`, `deleteObjectifRow` accepte la nouvelle table.
- `src/lib/objectifs.ts` : fonction pure `latestFollowers(manuel, hebdo)` qui choisit la valeur la plus récente et sa date ; tests Vitest (manuel seul, hebdo seul, plus récent gagne, aucun relevé).
- `dashboard.objectifs.tsx` : formulaire, affichage de la date, historique ; invalidation de la requête après enregistrement.
- AGENTS.md : ajouter la nouvelle table à la règle du dashboard.
