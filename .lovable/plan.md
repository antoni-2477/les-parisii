# Header : FR/EN et pictos 10 % plus grands

## Ce qui change
- Le « FR / EN » du header passe de 14 px à environ 15,4 px.
- Les pictos recherche, compte et panier passent de 20 px à 22 px.
- Le menu (La Casquette, Les Parisii, Manifeste, Bonjour), le logo et le pied de page ne changent pas.
- L'alignement horizontal sur la même ligne que le menu est conservé.

## Détails techniques
- `src/components/home/LanguageSwitcher.tsx` : la taille « sm » passe à `text-[15.4px] leading-5`.
- `src/components/home/Header.tsx` : les icônes passent de `size-5` à `size-[22px]` ; le bloc de droite et les boutons passent de `h-5` à `h-[22px]`, avec un `pb` ajusté pour que le centre des pictos et le bas des lettres FR/EN restent alignés sur le menu.
- Vérification Playwright en FR et en EN, à 1280 px et 1717 px : on mesure les tailles (+10 %) et l'alignement, avec 1 px d'écart maximum.
