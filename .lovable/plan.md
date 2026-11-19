# Page d'accueil « Les Parisii »

Reproduire fidèlement la maquette jointe sur la page d'accueil (/). Aucune IA, aucune autre page pour l'instant.

## Style
- Fond crème (#F7F2EA), textes et boutons noirs (#111111), fines lignes grises de séparation.
- Titres et textes en Source Serif 4, avec l'italique pour les phrases d'accroche ; légendes en Barlow Condensed, en gras et en petites capitales.
- Ambiance éditoriale et premium, façon magazine.

## Sections (de haut en bas)
1. En-tête : logo provisoire (monogramme + « LES PARISII »), menu centré LA CASQUETTE · E-BOUTIQUE · LES PARISII · MANIFESTE, icônes recherche / compte / panier. Menu burger sur mobile.
2. Grande bannière : emplacement photo pleine largeur, titre « Paris se porte tous les jours. », sous-titre en italique, bouton crème « COMMANDEZ ICI », légende « SAMI & MAËLLE — LIGNE 7 — 23H17 ».
3. Bloc produit en 2 colonnes séparées par un trait vertical : emplacement casquette | « La Casquette », texte, « 45€ » en italique, bouton noir « Voir le produit ».
4. Galerie de 3 photos avec leurs légendes (Bastille, rue Mansart, quai de Valmy).
5. Manifeste : citation en italique | texte communauté + bouton « Lire le manifeste ».
6. « Les Parisii » : 3 cartes (image, titre, texte, flèche →).
7. Pied de page : fine ligne, petit monogramme, icônes Instagram et Spotify.

## Images
Emplacements gris neutres aux bons formats, faciles à remplacer quand vous enverrez le logo et les photos. Les liens du menu et les boutons sont visibles mais ne mènent encore nulle part.

## Responsive
Sur mobile, les colonnes s'empilent et les traits verticaux deviennent horizontaux.

## Détails techniques
- Réécrire src/routes/index.tsx, avec un head() propre à la page (titre, description, og).
- Ajouter les tokens de couleur et de police dans src/styles.css ; charger les polices Google via un lien dans __root.tsx et mettre à jour les métadonnées de base.
- Composants dans src/components/home/ ; icônes lucide-react.
