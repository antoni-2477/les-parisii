# Agrandir la carte dans son cadre

## Ce qui change
- La carte en noir et blanc (carte de gauche, « Avant Paris, les Parisii ») est zoomée d'environ 15 % dans son cadre. Les marges grises et une partie de la bordure disparaissent, et la carte remplit mieux l'espace.
- Le cadre garde la même taille et le même format que les deux autres photos. Les autres cartes, les titres et les textes ne changent pas.

## Détails techniques
- `src/routes/index.tsx` : ajout d'un champ optionnel `zoom` sur la carte « territoire ». L'`<img>` est entourée d'un conteneur `aspect-[16/9] overflow-hidden`, et `scale-[1.15]` est appliqué uniquement à cette image.
