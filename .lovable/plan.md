# Élargir le texte d'intro de la page Bonjour

Objectif : que « …envie de dire bonjour ? » tienne sur la première ligne, sans que le point d'interrogation passe seul au début de la ligne suivante.

## Changements
- Élargir uniquement le paragraphe d'intro sous « Bonjour. » (le reste de la page — FAQ, formulaire — garde sa largeur actuelle).
- Ajouter une espace insécable avant « ? » (règle typographique française), pour que le point d'interrogation ne soit plus jamais séparé de « bonjour », quelle que soit la taille d'écran.

## Détails techniques
- `src/routes/bonjour.tsx`, ligne 34 : sur le `<p>`, ajouter `md:-mr-24 lg:-mr-40` (déborde à droite du conteneur `max-w-2xl`) ou le sortir avec une largeur `md:max-w-3xl` ; remplacer l'espace avant « ? » par `\u00A0`.
- Vérifier au navigateur à 1280 px et 1717 px que « ? » est sur la première ligne.
