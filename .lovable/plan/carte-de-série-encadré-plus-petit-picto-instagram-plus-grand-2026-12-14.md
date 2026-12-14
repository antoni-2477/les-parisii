# Carte de série, encadré plus petit, picto Instagram plus grand

1. **Page La Casquette, carrousel** : ajout de la photo « Carte de série » en 10e vue (FR et EN), affichée en entier sur son fond clair. Sur ordinateur, les miniatures passent à deux lignes de 5. Texte alternatif : « Carte de série numérotée Les Parisii, Série 01 » / « Les Parisii numbered series card, Series 01 ».
2. **Encadré « Édition limitée · Série 01 »** : 15 % plus petit (textes, marges et trait rouge réduits ensemble), couleurs inchangées.
3. **Pied de page** : picto Instagram deux fois plus grand (20 px → 40 px).

## Détails techniques
- Photo publiée via lovable-assets (`card-serie.jpeg.asset.json`) et déposée dans le bucket `site-media` pour le build Vercel ; nouvelle entrée dans `media` de `ProductGallery.tsx` et dans `gallery.photos` de `fr.json`/`en.json`.
- `CapCheckout.tsx` : tailles ×0,85 (ex. 2.4rem → 2.04rem, text-2xl → 1.275rem, paddings réduits).
- `Footer.tsx` : `size-5` → `size-10`.
- Vérification : captures 1280 et 390 px, tests i18n et suite Vitest.
