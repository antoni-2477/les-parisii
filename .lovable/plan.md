# Photo de la cathédrale sur la page « Les Parisii, peuple de la Seine »

- La grande photo en haut de la page (le livre ouvert sur la carte) est remplacée par ta photo de Notre-Dame et de la Seine, en français et en anglais.
- Même emplacement, même cadrage en bandeau large : le haut et le bas de la photo seront un peu rognés, la cathédrale reste au centre.
- Texte alternatif : « Notre-Dame de Paris et la Seine vues des toits » / « Notre-Dame de Paris and the Seine seen from the rooftops ».
- Rien d'autre ne change. L'ancienne photo du livre reste en réserve, au cas où.

## Détails techniques
- `lovable-assets create` → `src/assets/cathedrale-notre-dame.jpg.asset.json`, et copie de l'original dans le bucket `site-media` (nécessaire au build Vercel, comme pour les photos précédentes).
- `ParisiiPage.tsx` : import du nouveau pointeur à la place de `card-carte-livre` ; `parisii.mapAlt` mis à jour en FR/EN.
- Vérification visuelle 1280 et 390 px, tests i18n.
