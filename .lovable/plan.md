# Nouvelles photos de la casquette et encadré compteur plus discret

Page La Casquette, en français et en anglais. Rien d'autre ne change.

## 1. Galerie photos
- La vue intérieure actuelle (visière rouge) est remplacée par ta nouvelle photo intérieure (im-interieur).
- Trois photos ajoutées : la visière avec l'étiquette dorée (im-visière), l'étiquette dorée en gros plan (im-stick), l'étiquette rouge suspendue (im-tag).
- La galerie passe à 9 vues, dans cet ordre : face, profil, arrière, intérieur, étiquette, broderie, visière, étiquette dorée, étiquette rouge.
- Les miniatures s'affichent sur deux lignes sur ordinateur (5 + 4) au lieu d'une ; sur mobile, trois rangées de 3.
- Le zoom, les flèches et le compteur « x / 9 » fonctionnent sur toutes les vues.

## 2. Encadré « Édition limitée · Série 01 »
- 20 % plus petit (textes, chiffres, marges), même disposition.
- Fond noir au lieu du bleu marine ; texte crème et fin trait rouge inchangés.

## Détails techniques
- Images via lovable-assets (pointeurs `.asset.json` dans src/assets/) et copiées dans le bucket privé `site-media` pour le build Vercel ; l'ancienne photo intérieure reste en réserve.
- `ProductGallery.tsx` : tableau `media` mis à jour, grille `grid-cols-3 sm:grid-cols-5`.
- `gallery.photos` dans fr.json et en.json : libellés et textes alternatifs des 3 nouvelles vues, alt de la vue intérieure ajusté.
- `--counter` dans styles.css → noir (≈ oklch(0.15 0 0)) ; tailles de `StockCounterBox` réduites d'environ 20 %.
- Vérification : test i18n, captures 1280 et 390 px (locale fr-FR), contraste crème sur noir.
