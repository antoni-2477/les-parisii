# Activer Vercel Web Analytics

Le projet n'a pas de fichier App.tsx : la racine de l'app est `src/routes/__root.tsx` (TanStack Start). Le composant y sera placé, ce qui revient au même effet que dans App.tsx.

## Étapes
1. Installer `@vercel/analytics` avec bun (lockfile mis à jour automatiquement).
2. Dans `src/routes/__root.tsx`, importer `Analytics` depuis `@vercel/analytics/react` et le rendre une fois dans le composant racine, à côté de `<Outlet />`. Aucun changement de design.
3. Vérifier : compilation OK, tests Vitest verts, page d'accueil sans erreur console dans l'aperçu (le script ne collecte réellement que sur Vercel).
4. Noter dans AGENTS.md : Vercel Web Analytics est monté une seule fois à la racine.

## Point à signaler (sans changer les textes)
La politique de confidentialité indique actuellement que la mesure d'audience Lovable n'est pas intégrée au site Vercel. Vercel Web Analytics est sans cookie, mais la section « mesure d'audience » mériterait de le mentionner. Je ne modifie pas le texte sauf si tu le demandes.

## Côté Vercel
Activer Web Analytics dans l'onglet Analytics du projet Vercel, puis redéployer.
