# Nouvelle photo principale de la casquette

## Ce qui change
- Sur la page « La Casquette », la première photo (vue de face trois quarts, fond blanc) est remplacée par votre nouvelle photo sur fond gris.
- Elle apparaît à la même place : en grand, dans la première miniature et dans l'agrandissement. Les trois autres vues ne changent pas.

## Détails techniques
- Envoyer l'image via lovable-assets (`src/assets/product-cap-front-gris.png.asset.json`).
- Dans `src/components/product/ProductGallery.tsx`, faire pointer l'import `front` vers ce nouveau pointeur ; supprimer l'ancien asset `product-cap-front.jpg` s'il n'est plus utilisé ailleurs.
