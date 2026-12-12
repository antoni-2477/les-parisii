# Accessibilité — Les Parisii

Vérification du 12 décembre 2026 sur l'application locale, `http://localhost:8080`. Le site Vercel doit être redéployé avant de contrôler cette version dans GitHub Actions.

## Périmètre

| Page | FR | EN |
| --- | --- | --- |
| Accueil | `/` | `/en` |
| Casquette | `/la-casquette` | `/en/the-cap` |
| Bonjour | `/bonjour` | `/en/hello` |
| Livraison | `/livraison` | `/en/shipping` |
| CGV | `/cgv` | `/en/terms` |
| Mentions légales | `/mentions-legales` | `/en/legal-notice` |
| Confidentialité | `/confidentialite` | `/en/privacy` |

Les 14 pages sont testées sur deux projets : Chrome ordinateur et mobile iPhone 390 px. Les tests n'envoient ni message valide, ni inscription, ni paiement.

## Outils et règles

- `@axe-core/playwright`, dans `e2e/accessibility.spec.ts` (niveau `@safe`).
- Balises axe : `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` (règles automatisables WCAG 2.1 niveaux A et AA).
- Chaque audit joint `axe.json` au rapport HTML. Une violation fait échouer le test ; aucune règle désactivée, aucune exclusion de page.
- Test au clavier FR/EN sur ordinateur et mobile : Tab atteint le menu, la langue, le bouton d'achat, l'augmentation de quantité, les champs Bonjour y compris le numéro de commande conditionnel et le champ newsletter. Vérification de l'indicateur de focus ; Échap ferme le sous-menu ordinateur et le menu mobile. Aucun clic d'achat n'est effectué.

## Corrections

- Indicateur global de focus clavier (contour de la couleur du texte, sans changement au repos), y compris les champs auparavant sans contour.
- Newsletter : nom accessible du champ conservé, champ obligatoire et limité à 255 caractères, bouton natif au clavier, retour de succès/erreur annoncé par rôle status/alert.
- Menu mobile : état `aria-expanded`, association au menu et fermeture avec Échap, retour du focus au bouton.
- Sous-menu ordinateur : fermeture avec Échap et retour du focus au lien principal ; il se rouvre lors d'une nouvelle entrée au clavier ou à la souris.
- Identité visuelle, couleurs et textes existants inchangés. Aucun problème de contraste n'a été signalé par les audits effectués.

## Résultats

Premier audit Python Playwright + axe : **28 pages/tailles, aucune violation** pour les règles wcag2a/wcag2aa. Premier passage de la suite : **28 audits axe réussis**, 4 tests clavier arrêtés sur un sélecteur ambigu entre « Ma commande » dans la FAQ et dans le formulaire. Le sélecteur a été limité au groupe « Sujet » (sans modification des attentes). Les parcours attendent explicitement que les interactions de l’en-tête soient chargées avant d’utiliser le clavier ; aria-pressed confirme aussi l’activation du sujet avant de contrôler le champ conditionnel.

Dernière suite safe complète : **88 tests réussis, 0 échec, 2 ignorés**, en 46 secondes. Les 2 tests ignorés concernent la liste d’attente de la page produit, visible uniquement lorsque le stock est épuisé. Parmi les réussites : **28 audits axe sans violation + 4 parcours clavier FR/EN ordinateur/mobile**. Tous les niveaux A/AA automatisables demandés sont activés. Les 105 tests Vitest passent également. Les tests de newsletter invalide vérifient qu’aucune requête d’envoi ne part, avec champs vides, e-mail invalide, emojis et texte script.

## Consulter les rapports

GitHub → Actions → Tests Playwright. Après un déploiement Production réussi, `safe` inclut ces audits ; on peut aussi le lancer manuellement. Le résumé français affiche les échecs et l'artefact `playwright-report` contient le rapport HTML, les captures, traces et résultats axe. Aucun logiciel à installer sur votre Mac.

## Limites

Une analyse automatisée et un contrôle Tab/Échap ne prouvent pas une conformité WCAG complète. Le lecteur d'écran, la pertinence des descriptions, tous les états du paiement Stripe, l'administration connectée, les formulaires après envoi et un appareil iPhone réel ne sont pas vérifiés ici. Le niveau `full` n'a pas été exécuté (il crée des données et peut consommer du stock).
