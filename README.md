# Les Parisii

Site de la marque Les Parisii : histoire, monogramme et vente de la casquette parisienne, série limitée et numérotée de 100 pièces à 45 €.

- Site : https://les-parisii.vercel.app
- Dépôt : antoni-2477/les-parisii
- Français par défaut ; version anglaise sous `/en`.

## Stack

Lovable sert d'éditeur. L'application utilise React 19, TypeScript, TanStack Start/Router/Query et Tailwind CSS 4. Elle est déployée sur Vercel (offre Pro, requise pour un site marchand) depuis GitHub, avec Supabase externe (PostgreSQL, Auth et stockage), Stripe direct (paiement embarqué), Resend direct (e-mails) et le SDK officiel Anthropic (API Claude, brouillons de réponse). Les tests de bout en bout s'exécutent sur GitHub Actions. Aucun service Lovable n'est requis à l'exécution du site Vercel.

## Fonctionnalités

- Pages de marque, galerie produit, compteur de stock mis à jour en direct.
- Paiement Stripe, carte/Apple Pay/Google Pay selon leur disponibilité, livraison Mondial Relay offerte ou Colissimo à 4,90 €, France métropolitaine.
- Webhook signé, commandes dédoublonnées, attribution atomique des numéros de série, e-mails de confirmation et d'expédition.
- Bonjour : messages, suivi et réponse manuelle depuis l'administration ; brouillons Claude facultatifs, toujours validés par l'administrateur avant envoi.
- Liste d'attente et newsletter du pied de page avec double opt-in FR/EN, dédoublonnage et désinscription.
- Administration réservée aux comptes autorisés, commandes, expéditions et inscriptions confirmées.
- CGV, mentions légales et confidentialité FR/EN, sitemap et liens de langue.
- Limitation des envois par IP hachée, contrôle des accès et purge nocturne des données anciennes.

## Installation locale (facultative)

Rien à installer sur votre Mac pour consulter les résultats des tests : GitHub Actions s'en charge. Pour développer localement, utiliser Node 22 et Bun :

```sh
git clone https://github.com/antoni-2477/les-parisii.git
cd les-parisii
bun install --frozen-lockfile
bun run dev
```

Configurer les variables dans l'environnement local privé. Ne jamais commiter de secrets.

## Variables d'environnement

Noms uniquement ; les valeurs restent dans Vercel et l'environnement privé :

| Variable | Usage |
| --- | --- |
| `VITE_SITE_URL` | Origine publique canonique, liens d'e-mails, sitemap et hreflang ; obligatoire pour Vercel |
| `VITE_SUPABASE_URL` | Réglage public Supabase fourni par le projet ; le client généré embarque actuellement son URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Réglage public Supabase ; le client généré embarque actuellement sa clé publique |
| `SUPABASE_URL` | URL Supabase côté serveur et copie des médias au déploiement |
| `SUPABASE_SERVICE_ROLE_KEY` | Accès serveur privé |
| `VITE_PAYMENTS_CLIENT_TOKEN` | Clé publique Stripe, même environnement que la clé secrète |
| `STRIPE_SECRET_KEY` | Clé Stripe privée, détermine test/live |
| `STRIPE_WEBHOOK_SECRET` | Signature du webhook |
| `RESEND_API_KEY` | Envoi des e-mails depuis contact@lesparisii.com |
| `RATE_LIMIT_SECRET` | Secret dédié au hachage des IP (repli sur la clé de service si absent) |
| `ANTHROPIC_API_KEY` | Brouillons Claude facultatifs ; sans clé, réponse manuelle |
| `ANTHROPIC_MODEL` | Modèle facultatif, défaut claude-haiku-5-5 |
| `NITRO_PRESET` | `vercel` pour une sortie Vercel hors de son environnement automatique |

`VERCEL` est fourni automatiquement par Vercel. Ne jamais préfixer une clé secrète par `VITE_`. `BASE_URL`, `E2E_LEVEL` et `CI` servent aux tests, pas aux visiteurs.

## Tests Vitest

```sh
bun run test --maxWorkers=2
```

Les tests unitaires couvrent produit, livraison, commandes, e-mails, accès, sécurité, limitations, i18n, sitemap et newsletter. Vitest ne lance que les tests sous `src/test/`, jamais `e2e/`.

## Tests Playwright

Dans GitHub → **Actions → Tests Playwright**, ouvrir une exécution : le résumé français indique les résultats et les échecs. Télécharger l'artefact `playwright-report` pour le rapport HTML, les captures et traces d'échec. Les tests axe joignent également leurs résultats JSON au rapport.

- **Automatique** : après un déploiement Vercel Production réussi, le niveau `safe` teste l'URL du déploiement (`target_url`), ou https://les-parisii.vercel.app en repli. Il n'envoie aucun formulaire valide, e-mail ou paiement. Aucun secret GitHub n'est nécessaire.
- **Manuel** : Actions → Tests Playwright → **Run workflow**, choisir `safe` ou `full` et éventuellement une URL. `full` refuse les clés Stripe live et ne doit viser qu'un environnement de test : un paiement test crée une commande et peut consommer du stock ; le message Bonjour valide est enregistré et peut envoyer un e-mail. Ne pas lancer `full` pour contrôler uniquement l'accessibilité.
- Navigateurs : Chrome ordinateur et mobile iPhone 390 px. Les tests WCAG AA et de navigation clavier appartiennent à `safe`. Les rapports sont conservés 14 jours.

Pour un développeur disposant déjà des navigateurs Playwright :

```sh
BASE_URL=http://localhost:8080 E2E_LEVEL=safe bunx playwright test --workers=2
```

Les tests ne font partie ni de `bun run build` ni de `bun run test`. GitHub Actions installe ses propres navigateurs ; aucune installation sur votre Mac n'est requise. Si Actions est désactivé, l'autoriser dans les réglages du dépôt et vérifier le lien entre Vercel et GitHub.

## Déploiement

Configurer les variables dans Vercel, connecter le dépôt GitHub et utiliser Node 22. Installer avec `bun install --frozen-lockfile`, compiler avec `bun run build`. La variable Vercel sélectionne automatiquement la sortie Nitro adaptée ; la cible de l'aperçu Lovable reste indépendante.

Les migrations versionnées sous `supabase/migrations/` sont appliquées à Supabase par l'outil de migration, jamais par un visiteur. Configurer le webhook Stripe vers `/api/public/payments/webhook` avec sa clé de signature. Les images du stockage privé `site-media` sont copiées dans la sortie statique Vercel au moment de la compilation.

## Documentation

- [Audit de sécurité fourni, texte original](docs/AUDIT-SECURITE.md)
- [Diagramme des données et rétention](docs/ERD.md)
- [Tests et résultats d'accessibilité](docs/ACCESSIBILITE.md)

Le médiateur de la consommation reste à compléter avant publication des CGV. Les tests automatiques ne remplacent ni une validation juridique, ni une vérification complète avec lecteur d'écran.
