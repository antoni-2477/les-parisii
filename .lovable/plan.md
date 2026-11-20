# Créer la table « users » (id, name, email)

## Ce qui va changer
- Activation de Lovable Cloud (base de données intégrée, aucun compte externe à créer).
- Création d'une table `users` avec trois colonnes :
  - `id` : identifiant unique généré automatiquement
  - `name` : nom (texte, obligatoire)
  - `email` : adresse e-mail (texte, obligatoire, unique : pas de doublon)
- Une date de création est ajoutée automatiquement (utile pour trier).
- Aucune page du site n'est modifiée à cette étape : la table est prête, mais rien ne l'utilise encore.

## Sécurité
- Les e-mails sont des données personnelles : personne ne peut lire ou modifier la table depuis le site public.
- Seul le serveur du site (et vous, depuis l'espace Cloud) y aura accès. On ouvrira des accès précis plus tard, selon l'usage (newsletter, comptes clients…).

## Détails techniques
- Migration SQL : `CREATE TABLE public.users (id uuid primary key default gen_random_uuid(), name text not null, email text not null unique, created_at timestamptz not null default now())`.
- `GRANT ALL ... TO service_role` uniquement ; RLS activée sans politique pour `anon`/`authenticated`.
- Table distincte du système de connexion intégré (`auth.users`) ; si des comptes clients sont ajoutés plus tard, on pourra la relier via `id`.
