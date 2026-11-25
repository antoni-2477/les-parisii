# Nouvelle image pour « Avant Paris, les Parisii »

## Ce qui change
- Dans la rangée « Les Parisii », la carte de gauche est remplacée par votre nouvelle photo : le livre ancien ouvert sur la carte de Lutèce et des Parisii.
- Même format que les deux autres photos. Le zoom ajouté pour l'ancienne carte est retiré, car cette photo remplit déjà son cadre.
- Le titre, le texte et la flèche ne changent pas.

## Détails techniques
- Envoi de l'image sur le stockage des fichiers du site (`card-carte-livre.png`).
- `src/routes/index.tsx` : `territoireAsset` pointe vers le nouveau fichier, et `zoom: true` est retiré de la carte.
- Suppression de l'ancienne image `card-territoire-nb.png`.
- Vérification visuelle de la rangée à l'écran.
