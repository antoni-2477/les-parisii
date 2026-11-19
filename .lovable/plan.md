# Photo d'ouverture : Sami & Maëlle, ligne 7

## Ce qui change
- Votre photo du métro remplace le cadre gris de la grande bannière, sous le menu.
- Elle occupe toute la largeur de la bannière. Sa partie noire à gauche sert de fond au titre « Paris se porte tous les jours. », au sous-titre, au bouton « Commandez ici » et à la légende, qui restent à leur place. Le couple apparaît à droite, sans être caché par le texte.
- Sur mobile, la photo reste en fond, cadrée sur le couple, avec un léger voile sombre derrière le texte pour qu'il reste lisible.
- La légende reste « SAMI & MAËLLE — LIGNE 7 — 23H17 ». Dites-moi si vous préférez l'orthographe « Samy ».

## Détails techniques
- Envoi de l'image sur le stockage des fichiers du site (`src/assets/hero-sami-maelle-ligne7.jpg.asset.json`).
- `src/routes/index.tsx` : remplacer le `Placeholder` du hero par une balise `<img>` en `absolute inset-0 object-cover object-right` ; panneau de texte transparent sur ordinateur, voile `bg-hero-overlay/60` sur mobile.
