# Plan du site (sitemap.xml)

Créer un plan du site à l'adresse https://hassle-free-ai-hub.lovable.app/sitemap.xml, pour aider Google à trouver vos pages publiques.

## Pages incluses
- Accueil (/)
- La Casquette (/la-casquette)

## Pages exclues (privées ou sans intérêt pour Google)
- Connexion, mot de passe oublié, nouveau mot de passe, retour Google
- Mon compte (/dashboard/*)
- Confirmation de commande
- Adresses techniques (paiements)

Les futures pages devront dire explicitement si elles vont dans le plan du site, pour ne jamais en oublier.

## robots.txt
Ajouter la ligne `Sitemap: https://hassle-free-ai-hub.lovable.app/sitemap.xml`, sans toucher aux règles existantes.

## Détails techniques
- Installer le générateur basé sur le routeur (recette knowledge://seo/sitemap/install.md) : `src/lib/sitemap.ts` + route serveur `src/routes/sitemap[.]xml.ts`.
- Ajouter `staticData.sitemap: true/false` sur chaque route ; exclusion du sous-arbre `_authenticated` et de `api`.
- Pas de `<lastmod>` (aucune date de modification fiable par page).
- Test de routage : le plan contient `/` et `/la-casquette` et pas `/login` ni `/dashboard`.
