# Header : menu, FR/EN et pictos alignés sur une même ligne

## Ce qui change
- Les mots du menu (The Cap / La Casquette, Les Parisii, Manifeste, Bonjour), le « FR / EN » et les trois pictos (recherche, compte, panier) partagent la même ligne horizontale.
- « FR / EN » passe à la même taille de texte que le menu, pour que les lettres reposent sur la même ligne de base.
- Les pictos sont centrés verticalement sur la hauteur des lettres du menu.
- Le logo à gauche, le sous-menu Les Parisii et le menu mobile ne changent pas.

## Détails techniques
- `src/components/home/Header.tsx` : le bloc de droite reçoit la même hauteur de ligne que la navigation (`h-5 leading-5`, même `pb-1`), en `items-center`. Les boutons de pictos passent en `flex h-5 items-center`, et le lien compte perd la taille de bouton shadcn (40 px) qui le décale aujourd'hui.
- `src/components/home/LanguageSwitcher.tsx` : passage de `text-xs` à `text-sm leading-5`, avec une prop de taille pour garder la petite version dans le pied de page.
- Vérification Playwright en FR et en EN, à 1280 px et 1717 px : on mesure le bas des lettres du menu, du FR/EN et le centre des pictos, avec 1 px d'écart maximum.
