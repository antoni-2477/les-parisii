# Commandes et expédition

## Ce qui existe aujourd'hui
- Les commandes payées ne sont enregistrées nulle part : le site les note seulement dans ses journaux techniques.
- Il n'existe aucun email de confirmation de commande : seule la page « Merci pour votre commande » existe. Aucun domaine d'envoi d'emails n'est configuré.

## Ce que vous obtiendrez
- Chaque commande payée est enregistrée automatiquement : date, nom et email du client, adresse de livraison, quantité, montant, statut « à expédier ».
- Nouvelle page **Commandes** dans votre espace connecté, réservée à vous (contact@lesparisii.com), liée depuis « Mon compte » et la page Administration. Les commandes apparaissent de la plus récente à la plus ancienne, avec un filtre « À expédier / Expédiées ».
- Sur chaque commande à expédier : un champ **numéro de suivi**, un choix **Colissimo / Mondial Relay** et un bouton **« Marquer comme expédiée »**.
- Ce clic passe la commande en « expédiée » (avec la date) et envoie au client l'email **« Ta casquette est partie »** avec le lien de suivi du transporteur.
- Comme il n'y a pas encore d'email de confirmation, l'email reprend le ton et la mise en page de la page « Merci pour votre commande » : fond crème, logo Les Parisii, titres en Source Serif, récapitulatif produit / quantité / adresse, puis bouton « Suivre mon colis ».
- Un même email n'est jamais envoyé deux fois pour une commande. Si l'envoi échoue, la commande reste « expédiée » et la page affiche « Email non envoyé » avec un bouton pour réessayer.

## Étape préalable : domaine d'envoi
- L'envoi d'emails nécessite un domaine qui vous appartient (par exemple lesparisii.com), vérifié par Lovable. Je vous afficherai la fenêtre de configuration au début du travail. Tant qu'il n'est pas vérifié, tout le reste fonctionne mais l'email ne part pas (la page l'indiquera).

## Détails techniques
- Table `commandes` : stripe_session_id (unique), environment, customer_email, customer_name, shipping_address (jsonb), quantity, amount_total, currency, status (`a_expedier`|`expediee`), carrier (`colissimo`|`mondial_relay`), tracking_number, shipped_at, email_sent_at, created_at. Accès service_role uniquement, RLS sans politique publique.
- Webhook Stripe : insertion `ON CONFLICT (stripe_session_id) DO NOTHING` ; le décrément du stock et l'ajout à la liste d'attente ne se font qu'à la première insertion (corrige aussi les doubles décréments en cas de renvoi du webhook).
- Server functions admin (`requireSupabaseAuth` + `has_role` admin) : listOrders, markShipped (zod : carrier enum, tracking 4–40 caractères alphanumériques), resendShippedEmail.
- Liens de suivi construits côté serveur : Colissimo `https://www.laposte.fr/outils/suivre-vos-envois?code=<n>`, Mondial Relay `https://www.mondialrelay.fr/suivi-de-colis/?numeroExpedition=<n>`.
- Scaffold des emails applicatifs puis template React Email `colis-expedie` (sujet « Ta casquette est partie »), envoyé via `sendTemplateEmail` avec idempotencyKey `colis-expedie-<order id>`.
- Route `/_authenticated/dashboard/commandes` (hors sitemap).
- Tests : construction des liens de suivi par transporteur, validation du numéro, une commande ne passe en « expédiée » qu'une fois.
