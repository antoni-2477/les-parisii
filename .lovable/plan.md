# Carte « Série 01 » façon maquette + sous-titres « Série limitée – Série 01 »

## Ce qui change (FR et EN)

1. **Accueil, carte « Série 01 »** : sur la partie noire de la photo de l'étiquette dorée, la mise en page de la maquette remplace la phrase actuelle :
   - « Découvrir » en grand, dans la même police que le titre « Paris se porte tous les jours » ;
   - dessous, « la première série limitée de la marque. » en plus petit, même police ;
   - un bouton « Commandez ici » identique à celui de la grande photo (fond crème, texte bleu marine, majuscules, angles droits).
   - Toute la carte mène toujours à La Casquette ; le bouton y mène aussi. Titre, description et flèche sous la photo restent comme aujourd'hui.
   - Anglais : « Discover » / « the brand's first limited edition. » / le libellé anglais du bouton déjà utilisé dans la grande photo.
2. **Accueil, bloc « La Casquette Les Parisii »** : sous-titre « Série limitée – Série 01 » (EN : « Limited edition – Series 01 »).
3. **Page La Casquette** : même sous-titre sous le titre « La Casquette Les Parisii ».

Rien d'autre ne change. Le texte crème sur le noir garde un contraste d'au moins 4,5:1, et je vérifierai ordinateur et mobile (sur mobile, la taille du texte s'adapte pour rester dans la partie noire).

## Détails techniques
- `src/i18n/fr.json` / `en.json` : `home.cards[2].overlay` remplacé par `overlayTitle` + `overlayText` ; nouvelle clé `product.subtitle`. Le bouton réutilise `home.order`.
- `HomePage.tsx` : le bouton de la carte est un `<span>` stylé comme le `Button` du hero (pas de lien imbriqué dans le lien de la carte) ; titre en `h`-font via la classe de titre existante, tailles `clamp`/responsive.
- `ProductPage.tsx` et bloc casquette de l'accueil : `<p>` sous le titre avec `product.subtitle`.
- Test i18n FR/EN, suite Vitest, captures 1280 et 390 px.
