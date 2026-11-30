# Menu du header : retirer « E-Boutique » et recentrer

## Ce qui change
- Le lien « E-Boutique » disparaît du menu (ordinateur et mobile).
- Il reste trois liens : La Casquette · Les Parisii · Manifeste.
- Ces trois liens sont centrés exactement au milieu du header, entre le logo à gauche et les icônes à droite, avec un espacement régulier entre eux.

## Détails techniques
- `src/components/home/Header.tsx` : `NAV` devient une liste `{ label, to }` des trois liens ; suppression de la branche `<a href="#">`.
- Header en grille `md:grid md:grid-cols-[1fr_auto_1fr]` : logo à gauche, nav au centre (`justify-self-center`, `gap-10`), icônes alignées à droite (`justify-self-end`), pour un centrage réel indépendant des largeurs du logo et des icônes.
- Menu mobile : mêmes trois liens.
