# Menu « Série limitée » et nouvelles cartes de l'accueil (FR + EN)

Rien d'autre ne change : design, autres pages et textes restent tels quels.

## 1. Menu « Les Parisii »
- « Esprit » devient « Série limitée » (EN « Limited edition ») et mène à la page La Casquette (/la-casquette, /en/the-cap).
- « Histoire » et « Monogramme » inchangés.

## 2. Cartes de la section « Les Parisii » de l'accueil
- Carte 1 « Avant Paris, les Parisii » : photo des toits de Paris à la place du livre ancien ; titre, texte et lien inchangés ; texte alternatif « Toits de Paris » / « Paris rooftops ».
- Carte 2 : inchangée.
- Carte 3 remplacée :
  - photo jointe (étiquette dorée Les Parisii sur fond noir), même cadrage 16/9 que les autres ;
  - par-dessus, à gauche sur le noir, en vrai texte : « Découvrir la série limitée » / « Discover the limited edition », crème, style légende en capitales, centré verticalement, marges confortables, lisible sur mobile ;
  - titre « Série 01 » / « Series 01 », texte « Une édition numérotée de 100 exemplaires, l'authentique casquette parisienne dessinée à Paris. » / « A numbered edition of 100 pieces, the authentic Parisian cap designed in Paris. » + flèche ;
  - toute la carte est un lien vers La Casquette, même effet de survol (flèche qui glisse) ;
  - texte alternatif : « Étiquette dorée en losange Les Parisii, l'authentique casquette parisienne, sur fond noir texturé » / « Gold diamond-shaped Les Parisii label, the authentic Parisian cap, on a textured black background ».

## 3. Vérifications
- Contraste crème sur le noir de l'image mesuré dans le navigateur (≥ 4,5:1).
- Hauteur et alignement des 3 cartes vérifiés sur ordinateur et mobile, FR et EN.
- Tests existants mis à jour s'ils citent « Esprit » ou « Paris, à force d'y vivre » ; suite complète relancée.

## Détails techniques
- Header.tsx : entrée `{ key: "spirit", page: "cap" }`, libellés dans fr.json / en.json (même clé).
- Image téléversée via lovable-assets (`card-numero-serie.jpg.asset.json`) et déposée aussi dans le bucket `site-media` pour la compilation Vercel.
- HomePage.tsx : import de `card-carte-livre` retiré ; carte 3 en lien `Link` vers la page "cap" via routes.ts ; texte posé en `absolute inset-y-0 left-0 flex items-center` sur la moitié gauche.
- Nouvelles clés i18n identiques en FR/EN (test i18n).
