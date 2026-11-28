# Page « Paris en cinq lettres » — le monogramme

## Ce qui change
- Nouvelle page `/paris-en-cinq-lettres`, dans le même style éditorial que la page « Les Parisii ».
- Sur l'accueil, la carte du milieu « Paris en cinq lettres » (titre et photo du dessin) devient cliquable et mène à cette page.

## Contenu de la page
1. Fil d'Ariane : Accueil / Paris en cinq lettres
2. Petite mention « Le monogramme », grand titre « Le monogramme Les Parisii »
3. Le texte fourni, mot pour mot, en deux paragraphes :
   - l'héritage (Charlemagne, Louis XIV, Henri II, « pour une ville cette fois »)
   - la construction des lettres (le I colonne, R et P, le A en arche, le S à revers, la tour Eiffel)
4. Le tableau du monogramme (les lettres P A R I S jusqu'au signe final) en grand, centré sur fond blanc, avec possibilité de l'agrandir au clic.
5. Phrase finale mise en avant en grand italique : « C'est un code : il y a ceux qui savent et ceux qui ne savent pas. Il y a aussi ceux qui le portent et ceux qui ne le portent pas. »
6. Bouton « Découvrir la casquette ».

## Détails techniques
- Image TABLEAU-MONO.png envoyée via lovable-assets → `src/assets/tableau-monogramme.png.asset.json`.
- Route `src/routes/paris-en-cinq-lettres.tsx`, `staticData: { sitemap: true }`, head() titre/description.
- `index.tsx` : ajouter `link: "/paris-en-cinq-lettres"` à la 2e carte.
- Mettre à jour le test du sitemap pour inclure la nouvelle page ; vérification Playwright du clic depuis l'accueil.
