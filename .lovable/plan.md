# Finir la checklist qualité

Design et textes existants inchangés, sauf les ajouts demandés. Toute modification de base passe par une migration ; stock et commandes existantes ne bougent pas (hors remplissage de product_id).

## 1. Newsletter du pied de page
- Le formulaire envoie vers joinWaitlist avec la source « newsletter » (contrainte CHECK élargie par migration : achat, formulaire, newsletter).
- Même règles que la liste d'attente : champ piège, limitation par IP, double opt-in avec e-mail FR/EN, pas de doublon.
- Messages : « Merci ! Confirme ton inscription dans l'e-mail que tu vas recevoir. » / « Thanks! Confirm your subscription in the email you'll receive. », plus un message d'erreur poli.
- Libellé accessible sur le champ, bouton utilisable au clavier.

## 2. Pages légales
- /cgv, /mentions-legales, /confidentialite et /en/terms, /en/legal-notice, /en/privacy, dans le style des pages existantes. Pour l'anglais, une traduction fidèle.
- Le tableau « À compléter » est reporté dans le texte : SASU BAD, capital 11 000 €, 10 rue Fromentin 75009 Paris, 828 381 616 R.C.S. Paris, TVA 828 381 616, adresse de retour identique. Directeur : Antoni Bellanger (la faute « Anthont » est corrigée).
- Restent signalés à l'écran, faute d'information : le médiateur (« [à compléter] ») et la date de mise à jour (remplacée par la date de mise en ligne).
- Le numéro de TVA donné (828 381 616) est un SIREN, pas un numéro de TVA (FR + 2 chiffres + SIREN). Je l'affiche tel quel, à faire vérifier.
- Pas de tableau « À compléter » ni de note « brouillon » sur le site.
- Pied de page : CGV, confidentialité, mentions légales ajoutées ; aucun lien « # » : retours → CGV#retractation, suivre ma commande et FAQ → Bonjour, la marque → Les Parisii, nous rejoindre → Instagram @lesparisii.
- Sous le bouton de paiement : « En payant, tu acceptes nos CGV » avec le lien (EN : « By paying, you accept our terms »).
- Ces pages apparaissent dans le sitemap.

## 3. Relations entre tables
- commandes.product_id : du texte obligatoire, par défaut 'la_casquette', relié à stock.product_id. Les commandes existantes sont renseignées.
- messages_contact.commande_id : facultatif, relié à commandes.id (ON DELETE SET NULL), rempli quand le numéro saisi correspond à une commande.
- Les droits et les règles RLS ne changent pas. Purge relancée sur des lignes fictives puis nettoyée.

## 4. Accessibilité (Playwright « safe »)
- @axe-core/playwright, règles wcag2a et wcag2aa : accueil, casquette, Bonjour, Livraison et les pages légales, en FR et EN, sur ordinateur et mobile.
- Test au clavier : Tab atteint le menu, la langue, l'achat, la quantité et les champs, avec un focus visible ; Échap ferme le menu.
- Corrections des libellés et du focus. Un contraste qui obligerait à changer le design t'est signalé, sans être modifié.

## 5. Documentation
- docs/AUDIT-SECURITE.md : le rapport d'audit déjà envoyé, tel quel.
- docs/ERD.md : schéma Mermaid à jour.
- docs/ACCESSIBILITE.md : pages, règles, corrections.
- Nouveau README : la marque, l'adresse du site, la stack, les fonctionnalités, l'installation locale, les noms des variables (sans valeurs), les tests, le déploiement et les liens vers docs/.

## Détails techniques
- Pages : composants partagés dans src/components/pages/ (LegalPage), textes dans fr.json/en.json, URLs dans src/i18n/routes.ts, staticData.sitemap.
- Le lien commande_id est rempli côté serveur dans sendContactMessage, par numéro de commande.
- Tests Vitest : source newsletter acceptée, clés i18n, et liaison commande_id. Puis tous les tests Vitest et Playwright « safe » en local.
