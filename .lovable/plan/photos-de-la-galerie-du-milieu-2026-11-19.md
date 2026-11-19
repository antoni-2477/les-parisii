# Photos de la galerie du milieu

## Ce qui change
Les trois cadres gris de la galerie (sous la casquette) sont remplacés par vos photos, avec leurs légendes actuelles :
- À gauche : Maëlle & Emma (duo) — « Maëlle & Emma — Bastille — 21h22 ».
- Au milieu : la fête — « Café de la rue Mansart — 19h42 ».
- À droite : Karim à vélo — « Karim — Quai de Valmy — 15h08 ».

Les photos gardent le même format, recadrées pour remplir leur cadre sans être déformées.

## Détails techniques
- Envoi des 3 images sur le stockage des fichiers du site (`gallery-maelle-emma.jpg`, `gallery-fete-mansart.jpg`, `gallery-karim-velo.jpg`).
- `src/routes/index.tsx` : le tableau `gallery` devient `{ caption, src }`, et `Placeholder` est remplacé par `<img className="aspect-[16/10] w-full object-cover">`.
