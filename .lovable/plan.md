# Agrandir la casquette d'environ 30 %

## Ce qui change
- La photo de la casquette dans le bloc produit devient environ 30 % plus grande (au-delà des 25 % demandés).
- Elle reste centrée dans sa colonne, sans être déformée ni coupée. Le texte « La Casquette » et le prix ne bougent pas.

## Détails techniques
- `src/routes/index.tsx` : largeur maximale de l'image passée de `max-w-md` (448 px) à `max-w-xl` (576 px). La marge droite de la colonne passe de `md:pr-10` à `md:pr-6` pour lui laisser la place.
