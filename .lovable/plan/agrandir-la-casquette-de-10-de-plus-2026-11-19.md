# Agrandir la casquette de 10 % de plus

## Ce qui change
- La casquette grandit encore d'environ 10 %.
- Pour lui faire de la place, la colonne de gauche (la photo) devient un peu plus large que celle de droite (le texte « La Casquette » et le prix). Le texte reste à côté et le trait vertical se décale légèrement vers la droite.

## Détails techniques
- `src/routes/index.tsx` : image `max-w-xl` (576 px) → `max-w-[634px]` ; grille du bloc produit `md:grid-cols-2` → `md:grid-cols-[1.15fr_1fr]` pour que la colonne image dispose d'environ 635 px.
