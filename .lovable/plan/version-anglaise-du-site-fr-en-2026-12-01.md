# Version anglaise du site (FR / EN)

## Ce que le visiteur verra
- Un sélecteur discret « FR / EN » en haut à droite du header, langue active en gras, sur toutes les pages, desktop et mobile.
- Le français reste la langue par défaut, aux adresses actuelles. L'anglais vit sous /en/… avec des adresses traduites.
- Première visite : si le navigateur n'est pas en français, le visiteur est envoyé vers la version anglaise de la page. Son choix ensuite est mémorisé et toujours respecté.
- Tous les textes publics passent par fr.json / en.json : menu et sous-menu, homepage, page produit (prix, bouton d'achat, compteur « Série 01 », état épuisé, liste d'attente, case « Me prévenir »), Les Parisii, Paris en cinq lettres, Manifeste, Bonjour (intro, FAQ, formulaire, erreurs, confirmation), Livraison, confirmation de commande, désinscription, pied de page (newsletter comprise).
- « Les Parisii » et le monogramme ne sont jamais traduits.
- Anglais provisoire, ton direct et court, à remplacer ensuite par ta version.

## Adresses anglaises
```text
/                       -> /en
/la-casquette           -> /en/the-cap
/les-parisii            -> /en/les-parisii
/paris-en-cinq-lettres  -> /en/paris-in-five-letters
/manifeste              -> /en/manifesto
/bonjour                -> /en/hello
/livraison              -> /en/shipping
/commande/confirmation  -> /en/order/confirmation
/desinscription         -> /en/unsubscribe
```
Le sélecteur bascule vers la page équivalente dans l'autre langue.

## Paiement et emails
- Stripe Checkout reçoit la langue active (fr ou en). Montant, stock, livraison inchangés.
- Chaque commande enregistre la langue du client (fr par défaut pour les anciennes).
- Emails de confirmation et d'expédition : version anglaise de chacun, même mise en page noir et blanc, envoyée selon la langue de la commande. Tes notifications de vente restent en français.

## Hors périmètre
- Connexion, inscription, mot de passe et administration restent en français (usage interne).

## Détails techniques
- react-i18next + i18next, ressources `src/i18n/fr.json` et `src/i18n/en.json` chargées en statique (pas de backend, SSR sûr). Instance créée par requête selon la langue déduite de l'URL, pour éviter tout écart d'hydratation.
- Routes anglaises : fichiers `src/routes/en/*.tsx` qui réutilisent les composants de page extraits des routes FR (contenu partagé dans `src/components/pages/`), la langue venant du préfixe d'URL. Table de correspondance FR↔EN unique dans `src/i18n/routes.ts`, utilisée par le sélecteur, les hreflang et le sitemap.
- head() de chaque page : `<link rel="alternate" hreflang="fr|en|x-default">`, `<html lang>` dans __root selon la langue. Sitemap : ajout des URL /en déclarées via staticData.sitemap.
- Détection première visite côté client uniquement (localStorage `lang`, puis navigator.language), redirection unique ; aucune redirection pour les robots côté serveur.
- Checkout : la fonction serveur reçoit `locale` validé par zod (`fr|en`), passe `locale` à `checkout.sessions.create` et `metadata.lang`. Aucune autre option modifiée.
- Migration : `ALTER TABLE public.commandes ADD COLUMN langue text NOT NULL DEFAULT 'fr' CHECK (langue IN ('fr','en'))`. Le webhook lit `metadata.lang` et l'enregistre dans l'upsert existant.
- Emails : les builders de `src/lib/orders.ts` prennent un paramètre `lang` avec des textes dictionnaire FR/EN ; l'action d'expédition admin utilise `commandes.langue`. Tests existants étendus : un test par langue pour confirmation et expédition.
- Messages de validation du formulaire Bonjour et de la liste d'attente : clés renvoyées par le serveur, traduites côté client.
- AGENTS.md : règle i18n (textes publics uniquement via fr.json/en.json, correspondance des URL centralisée).
- Vérification Playwright : bascule FR/EN, mémorisation, redirection navigateur anglais, hreflang présents, /en/shipping rendu en anglais.
