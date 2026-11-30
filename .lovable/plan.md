# Menu du header : réalignement et ajout de « Bonjour »

## Ce qui change
- Les mots du menu sont réalignés sur la même ligne de base : « Les Parisii » ne descend plus par rapport aux autres.
- Un quatrième élément « Bonjour » est ajouté après « Manifeste ».
- « Bonjour » est grisé et ne mène nulle part pour l'instant (la page Contact viendra plus tard), comme « Esprit » dans le menu déroulant.
- Les quatre mots restent centrés dans l'en-tête, régulièrement espacés : La Casquette · Les Parisii · Manifeste · Bonjour.
- Menu mobile : « Bonjour » apparaît aussi, grisé, après « Manifeste ».

## Détails techniques
- `src/components/home/Header.tsx` : le décalage vient du conteneur du menu déroulant autour de « Les Parisii », dont la hauteur de ligne diffère de celle des liens simples. Le menu passe en `items-baseline`, et chaque entrée (lien simple, déclencheur du menu déroulant, élément grisé) utilise la même classe de texte et la même hauteur de ligne.
- `NAV` accepte une entrée sans `to`, rendue en `<span aria-disabled="true">` avec une opacité réduite.
- Vérification Playwright : les positions verticales des quatre mots sont identiques, le menu déroulant fonctionne toujours, capture du header.
