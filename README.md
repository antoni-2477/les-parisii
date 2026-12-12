# IA Sans Clé

Aide-moi à créer une application basée sur l'IA avec Lovable AI au lieu de mes propres clés API de fournisseurs d'IA.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/74c586f9-40fe-4e86-a858-e1388d54f321).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Tests Playwright

Les tests de bout en bout (dossier `e2e/`) tournent sur GitHub Actions contre le site Vercel ; rien à installer sur ton ordinateur.

- **Automatique** : après chaque déploiement Production réussi sur Vercel, les tests « safe » se lancent (ils n'écrivent rien, n'envoient aucun e-mail et ne paient rien).
- **Résultats** : onglet **Actions** du dépôt → « Tests Playwright » → la dernière exécution. Le résumé en français liste les échecs ; le rapport complet et les captures sont dans l'artefact **playwright-report** en bas de la page.
- **Lancer « full » à la main** : onglet **Actions** → « Tests Playwright » → **Run workflow** → choisir `full` → **Run workflow**. Il fait un vrai paiement de test (carte 4242), un abandon de paiement et un envoi du formulaire Bonjour avec une adresse @example.com. Il refuse de tourner si le site utilise une clé Stripe live. Attention : le paiement test décompte une casquette du stock réel et crée une commande de test.
