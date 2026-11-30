# Commandes et expédition

## Ce qui existe aujourd'hui
- Les commandes payées ne sont enregistrées nulle part : le site les note seulement dans ses journaux techniques.
- Il n'existe aucun email de confirmation de commande : seule la page « Merci pour votre commande » existe. Resend n'est pas encore connecté au projet.

## Ce que vous obtiendrez
- Chaque commande payée est enregistrée automatiquement : date, nom et email du client, adresse de livraison, quantité, montant, statut « à expédier ».
- Nouvelle page **Commandes** dans votre espace connecté, réservée à vous (contact@lesparisii.com), liée depuis « Mon compte » et la page Administration. Les commandes apparaissent de la plus récente à la plus ancienne, avec un filtre « À expédier / Expédiées ».
- Sur chaque commande à expédier : un champ **numéro de suivi**, un choix **Colissimo / Mondial Relay** et un bouton **« Marquer comme expédiée »**.
- Ce clic passe la commande en « expédiée » (avec la date) et envoie au client l'email **« Ta casquette est partie »** avec le lien de suivi du transporteur.
- Nouvel email de **confirmation de commande**, envoyé automatiquement après chaque paiement réussi.
- Les deux emails partent de **contact@lesparisii.com** via Resend, et partagent la même mise en page, qui reprend le ton et la mise en page de la page « Merci pour votre commande » : fond crème, logo Les Parisii, titres en Source Serif, récapitulatif produit / quantité / adresse, puis bouton « Suivre mon colis ».
- Un même email n'est jamais envoyé deux fois pour une commande. Si l'envoi échoue, la commande reste « expédiée » et la page affiche « Email non envoyé » avec un bouton pour réessayer.

## Étape préalable : Resend
- Au début du travail, une fenêtre vous demandera de connecter votre compte Resend.
- Le domaine lesparisii.com doit être vérifié dans votre compte Resend pour envoyer depuis contact@lesparisii.com. Tant qu'il ne l'est pas, tout le reste fonctionne mais les emails ne partent pas (la page Commandes l'indiquera).

## Détails techniques
- Table `commandes` : stripe_session_id (unique), environment, customer_email, customer_name, shipping_address (jsonb), quantity, amount_total, currency, status (`a_expedier`|`expediee`), carrier (`colissimo`|`mondial_relay`), tracking_number, shipped_at, email_sent_at, created_at. Accès service_role uniquement, RLS sans politique publique.
- Webhook Stripe : insertion `ON CONFLICT (stripe_session_id) DO NOTHING` ; le décrément du stock et l'ajout à la liste d'attente ne se font qu'à la première insertion (corrige aussi les doubles décréments en cas de renvoi du webhook).
- Server functions admin (`requireSupabaseAuth` + `has_role` admin) : listOrders, markShipped (zod : carrier enum, tracking 4–40 caractères alphanumériques), resendShippedEmail.
- Liens de suivi construits côté serveur : Colissimo `https://www.laposte.fr/outils/suivre-vos-envois?code=<n>`, Mondial Relay `https://www.mondialrelay.fr/suivi-de-colis/?numeroExpedition=<n>`.
- Connecteur Resend (passerelle) ; helper serveur `src/lib/email.server.ts` qui rend deux templates React Email (`commande-confirmee`, `colis-expedie` « Ta casquette est partie ») et appelle `POST /emails` avec `from: Les Parisii <contact@lesparisii.com>` et l'en-tête `Idempotency-Key` (`<template>-<order id>`).
- Colonne `confirmation_sent_at` ; envoi de la confirmation depuis le webhook à la première insertion de la commande.
- Route `/_authenticated/dashboard/commandes` (hors sitemap).
- Tests : construction des liens de suivi par transporteur, validation du numéro, une commande ne passe en « expédiée » qu'une fois.
