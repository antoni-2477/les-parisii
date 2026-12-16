# Maîtriser les retours à la ligne selon l'écran

Objectif : textes mieux coupés sur téléphone et tablette, sans rien changer à l'affichage sur ordinateur (1280 px et plus), en français et en anglais.

## Ce que j'ai constaté

- Retours à la ligne forcés dans les textes : 5 phrases, identiques en FR et EN — accroche de l'accueil (« Paris se vit… »), citation « Avant Paris, il y avait les Parisii », communauté, et deux paragraphes de la page Livraison.
- Grand titre de l'accueil : retour à la ligne suivi de 9 espaces de décalage, à toutes les tailles d'écran.
- Aucun titre ni paragraphe n'utilise aujourd'hui l'équilibrage des lignes.
- Tailles de titres : toutes ont une taille téléphone, la plupart une taille à partir de 768 px, aucune n'a de règle propre à 1024 px (elles héritent de la précédente). Six titres n'ont qu'une seule taille (accueil « La Casquette » et « Les Parisii », trois intertitres de la page Les Parisii, page de confirmation).
- fr.json : 77 espaces ordinaires devant : ; ! ? » et 3 après «, seulement 2 espaces insécables.

## Ce que je vais faire

1. **Retours à la ligne des textes** — les coupures écrites dans fr.json et en.json ne s'affichent qu'à partir de 1024 px. En dessous, le texte coule normalement, avec une espace à la place de la coupure (sinon « pas.Une » se collerait).
2. **Grand titre de l'accueil** — le décalage de la deuxième ligne n'apparaît qu'à partir de 1024 px. En dessous, les deux lignes restent l'une sous l'autre, alignées à gauche.
3. **Équilibrage** — lignes équilibrées sur les titres (h1, h2, h3) et dernier mot jamais seul sur les paragraphes, sur toutes les pages publiques et le pied de page.
4. **Tailles de titres** — je mesure chaque titre à 390 px, en FR et EN. Je ne réduis la taille téléphone que si un titre coupe un mot ou dépasse ; la taille actuelle est alors conservée telle quelle à partir de 768 px.
5. **Espaces insécables** — dans fr.json, espace insécable avant : ; ! ? » et après «. Aucun autre caractère ne change ; en.json n'est pas concerné.

## Points d'attention

- **Équilibrage et ordinateur** : équilibrer un titre ou un paragraphe peut déplacer une coupure, même à 1280 px. Je compare donc des captures avant/après à 1280 et 1440 px sur chaque page publique, FR et EN. Là où une ligne bouge, l'équilibrage est limité aux écrans de moins de 1024 px pour cet élément. Résultat : aucun changement visible sur ordinateur.
- **Tailles à 1024 px** : je n'ajoute pas de troisième taille aux titres, car cela modifierait l'ordinateur. Je te donne simplement le tableau des tailles par écran dans le compte rendu.
- **Espaces insécables** : elles suivront aussi dans les titres d'onglet et descriptions de partage, qui viennent du même fichier. Les e-mails de commande ne sont pas concernés.

## Ce qui ne change pas

Aucune règle lg: ou xl: existante, aucune couleur, aucun mot. Rien dans le paiement (encadré de commande compris), l'administration, la connexion ou la base.

## Vérifications

- Captures à 390, 768, 1024, 1280 et 1440 px des pages publiques FR et EN ; comparaison avant/après à 1280 et 1440 px.
- Mesure à 390 px : aucun titre plus large que l'écran, aucun mot coupé.
- Un petit test automatique qui échoue si une espace ordinaire revient devant : ; ! ? » dans fr.json.
- Tests existants (123) et compilation.

## Détails techniques

- Coupures : classe utilitaire sur l'élément parent des `<Trans>` concernés (`max-lg:[&_br]:hidden`), et une espace ajoutée devant chaque `<br/>` dans fr.json/en.json (invisible sur ordinateur, car en fin de ligne).
- Titre : `{"\u00a0 …"}` enveloppé dans `<span className="hidden lg:inline">`.
- `text-balance` / `text-pretty` posées sur les éléments de `src/components/pages/*` (hors ConfirmationPage) et `home/Footer.tsx`, pas en règle globale, pour ne toucher ni `CapCheckout` ni `_authenticated`. Repli `max-lg:text-balance` / `max-lg:text-pretty` là où la capture ordinateur diffère.
- Tailles : si besoin, `text-5xl` → `text-4xl md:text-5xl` (valeur md+ inchangée).
- fr.json : remplacement par script (` ` → U+00A0 devant `[:;!?»]` et après `«`), JSON revalidé, clés comparées à en.json ; vérification que les sélecteurs de texte des tests e2e correspondent toujours.
- Test : `src/test/i18n.test.ts`.
