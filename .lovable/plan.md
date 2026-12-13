# Encadré compteur « Série 01 » sur la page casquette

Remplacer la petite ligne grise « Série 01 · 98 / 100 » par un encadré fidèle à la maquette, au même endroit (entre Taille et Quantité), FR et EN. Rien d'autre ne change sur la page.

## Rendu (comme la maquette)

```text
┌─────────────────────────────────────────────┐
│▌ ÉDITION LIMITÉE     │  98 / 100            │
│▌ Série 01            │  casquettes restantes│
└─────────────────────────────────────────────┘
```

- Fond bleu marine foncé, texte crème/blanc, coins droits, largeur adaptée au contenu (pleine largeur sur mobile si besoin).
- Fin trait vertical rouge à gauche (rappel de la sous-visière).
- Gauche : « ÉDITION LIMITÉE » en petites capitales espacées, dessous « Série 01 » en grand avec la police à empattements du titre.
- Séparateur vertical fin et clair.
- Droite : « 98 » très grand, « / 100 » plus petit, dessous « casquettes restantes ».
- Le chiffre reste en direct (mise à jour en temps réel déjà en place) ; si épuisé, « 0 / 100 » et le bloc « épuisé » actuel en dessous.
- EN : « LIMITED EDITION », « Series 01 », « caps left ».
- Lecteurs d'écran : une phrase complète, ex. « Série 01, édition limitée : 98 casquettes restantes sur 100 ».

## Détails techniques

- `src/components/product/CapCheckout.tsx` : nouveau composant `StockCounterBox` (même `data-testid="stock-counter"`), alimenté par `stock.remaining` / `stock.initial`.
- Couleurs via jetons : ajout de `--counter` / `--counter-foreground` / `--counter-accent` dans `src/styles.css` (marine, crème, rouge).
- Nouvelles clés `checkout.limited`, `checkout.seriesLabel`, `checkout.capsLeft`, `checkout.counterAria` dans fr.json et en.json (test i18n).
- Vérification : tests Vitest/i18n, capture navigateur desktop et 390 px, contrôle axe du contraste.
