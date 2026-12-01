# Deux photos de détail dans la galerie de La Casquette

## Ce qui change
- La galerie de la page La Casquette passe de 4 à 6 photos, avec deux nouvelles miniatures à la fin :
  - **Étiquette** : l'étiquette intérieure « Les Parisii — L'authentique casquette parisienne »
  - **Broderie** : gros plan sur le monogramme brodé
- Les miniatures passent sur 6 colonnes en ordinateur (3 par ligne sur mobile) ; le compteur affiche « x / 6 ».
- Les flèches et l'agrandissement au clic fonctionnent aussi pour les deux nouvelles photos.
- Les photos sont recadrées pour remplir le carré, comme de vrais gros plans.

## Détails techniques
- Envoi de detail01.png et detail02.png via lovable-assets → `src/assets/product-cap-etiquette.png.asset.json`, `src/assets/product-cap-broderie.png.asset.json`.
- `src/components/product/ProductGallery.tsx` : ajout au tableau `photos` (option `cover` pour `object-cover`), grille `grid-cols-3 sm:grid-cols-6`, compteur `photos.length` au lieu de 4.
- Vérification Playwright : 6 miniatures, clic sur « Broderie » l'affiche en grand.
