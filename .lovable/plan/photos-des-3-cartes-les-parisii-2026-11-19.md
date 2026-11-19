# Photos des 3 cartes « Les Parisii »

## Ce qui change
Les trois cadres gris de la dernière rangée sont remplacés par vos photos :
- À gauche, « Avant Paris, les Parisii » : la carte ancienne (TERRITOIRE).
- Au milieu, « Paris en cinq lettres » : le dessin du monogramme.
- À droite, « Paris, à force d'y vivre » : les toits de Paris.

Les trois photos gardent le même format, sont recadrées pour remplir leur cadre sans être déformées, et les titres, les textes et les flèches ne changent pas.

## Détails techniques
- Envoi des 3 images sur le stockage des fichiers du site (`card-territoire.jpg`, `card-dessin-monogramme.jpg`, `card-toits-paris.jpg`).
- `src/routes/index.tsx` : ajout d'un champ `src` à chaque carte, et `Placeholder` remplacé par `<img className="aspect-[16/9] w-full object-cover">`.
