# Ajouter le vrai logo Les Parisii

## Ce qui change
- **En-tête** (au-dessus de la grande photo, à gauche) : le logo provisoire « ÆR + LES PARISII » est remplacé par votre logo complet (monogramme + « LES PARISII »), à une taille proche de la maquette.
- **Pied de page** (en bas à gauche) : le petit monogramme provisoire est remplacé par votre logo, en version réduite.
- **Icône de l'onglet du navigateur** : elle reprend aussi votre logo à la place de l'icône par défaut.

## Détails techniques
- Héberger le PNG avec lovable-assets (src/assets/logo-parisii.png.asset.json) et l'afficher via un composant Logo dans src/components/home/ (texte alternatif « Les Parisii »).
- Header.tsx : hauteur ~80 px sur ordinateur, ~60 px sur mobile. index.tsx : pied de page ~40 px.
- Favicon : public/favicon.png en 64x64 avec marge, lien mis à jour dans __root.tsx, suppression de public/favicon.ico.
