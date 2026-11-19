# Ajouter la photo de la casquette bleu marine

## Ce qui change
- Le cadre gris « Casquette bleu marine » du bloc produit (à gauche de « La Casquette », 45 €) est remplacé par votre photo de casquette.
- Le fond de l'image étant transparent, la casquette s'affiche directement sur le fond crème de la page, centrée, sans être déformée ni coupée.

## Détails techniques
- Envoyer l'image sur le stockage des fichiers du site (pointeur `src/assets/cap-navy.png.asset.json`).
- Dans `src/routes/index.tsx`, remplacer le `Placeholder` du bloc produit par une balise `<img>` (`object-contain`, `aspect-[4/3]`, `max-w-md`, texte alternatif « Casquette Les Parisii bleu marine »).
