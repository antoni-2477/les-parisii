# Menu déroulant « Les Parisii » dans le header

## Ce qui change
- Au survol de « Les Parisii » dans le menu, un petit menu déroulant sobre apparaît juste en dessous, avec trois éléments :
  - **Histoire** → page « Les Parisii, peuple de la Seine » (/les-parisii)
  - **Monogramme** → page « Paris en cinq lettres » (/paris-en-cinq-lettres)
  - **Esprit** → grisé, non cliquable pour l'instant (la page « Paris, à force d'y vivre » viendra plus tard)
- Style assorti au site : fond crème, fine bordure grise, petites capitales, pas d'ombre marquée.
- Cliquer sur « Les Parisii » lui-même mène toujours à la page Histoire.
- Au clavier, le menu s'ouvre aussi quand on arrive sur « Les Parisii » avec Tab.
- Sur mobile : les trois éléments apparaissent en retrait sous « Les Parisii » dans le menu burger.

## Détails techniques
- `src/components/home/Header.tsx` : l'entrée « Les Parisii » reçoit `children` ; rendu dans un conteneur `relative group`, sous-menu `absolute` affiché via `group-hover` et `group-focus-within` (avec une zone tampon pour ne pas se fermer en descendant la souris).
- « Esprit » rendu en `<span aria-disabled="true">` avec opacité réduite.
- Vérification Playwright : survol → trois éléments visibles, clic Histoire et Monogramme ouvrent les bonnes pages.
