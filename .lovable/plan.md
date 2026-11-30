# Email de confirmation avec numéro dans la série

La plupart est déjà en place : Resend est connecté (aucune clé à vous demander), l'email part depuis « Les Parisii <contact@lesparisii.com> » après chaque paiement confirmé, et la table des commandes existe déjà (client, email, adresse, montant, statut). Ce plan ajoute ce qui manque.

## Ce qui change
- **Numéro dans la série** : chaque casquette vendue reçoit son numéro dans l'ordre des ventes (« Casquette 37 / 100 »). Pour une commande de plusieurs casquettes : « Casquettes 37–39 / 100 ». Le numéro est attribué en même temps que la vente, donc deux clients n'ont jamais le même.
- **Numéro de commande** court et lisible, par exemple **LP-0037**.
- **Statuts** affichés « Payée » / « Expédiée » (dans l'administration et la table).
- **Email refait** en noir et blanc : logo Les Parisii en haut, fond blanc, texte noir, ton court et direct, par exemple :
  > Salut Camille.
  > C'est payé. Ta casquette est la **37 / 100** de la Série 01.
  > Commande LP-0037 · La Casquette Les Parisii · 45,00 €
  > Livraison : 12 rue de Lancry, 75010 Paris
  > Elle part sous 48 à 72 h. On t'écrit quand elle est en route.
  > — Les Parisii
- Le prénom vient du nom saisi au paiement (premier mot) ; s'il manque, « Salut. ».
- L'email d'expédition passe au même style noir et blanc pour rester assorti.

## À vérifier de votre côté
Le domaine lesparisii.com doit être validé dans Resend, sinon les emails sont refusés. Je ne peux pas le vérifier d'ici.

## Détails techniques
- Migration : `commandes` + `order_number serial` (unique), `series_start int`, `series_end int` ; statut `a_expedier` affiché « Payée » (pas de renommage pour ne rien casser).
- `sell_stock` renvoie déjà le restant ; nouvelle fonction `sell_stock_numbered(_product, _qty)` renvoyant `(first_no, last_no)` = `sold+1 .. sold+_qty` dans le même UPDATE atomique ; le webhook enregistre ces numéros sur la commande.
- `confirmationEmail` / `shippedEmail` dans `src/lib/orders.ts` : nouveau layout blanc/noir, prénom, `LP-` + numéro sur 4 chiffres, ligne série ; tests ajoutés (formatage du numéro de série et de commande, prénom).
- Admin commandes : afficher numéro de commande et numéro(s) dans la série.
