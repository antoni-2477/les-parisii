# Diagramme des données — Les Parisii

Schéma vérifié sur Supabase le 12 décembre 2026. Ce diagramme représente les six tables applicatives publiques et la référence aux comptes Supabase Auth ; il ne contient aucune donnée client.

```mermaid
erDiagram
  stock ||--o{ commandes : "product_id"
  commandes o|--o{ messages_contact : "commande_id facultatif"
  auth_users ||--o{ user_roles : "user_id"
  stock {
    text product_id PK
    integer quantity "ancien compteur"
    integer initial_quantity
    integer sold
    timestamptz updated_at
    timestamptz low_alert_sent_at
    timestamptz empty_alert_sent_at
  }
  commandes {
    uuid id PK
    text stripe_session_id UK
    integer order_number UK
    text product_id FK "non nul, défaut la_casquette"
    text environment "sandbox ou live"
    text customer_email "facultatif"
    text customer_name "facultatif"
    jsonb shipping_address
    integer quantity
    integer amount_total "centimes"
    text currency
    text status "a_expedier ou expediee"
    boolean hors_stock
    integer series_start
    integer series_end
    text shipping_method
    integer shipping_amount "centimes"
    text carrier
    text tracking_number
    text langue "fr ou en"
    timestamptz shipped_at
    timestamptz email_sent_at
    timestamptz confirmation_sent_at
    timestamptz created_at
  }
  messages_contact {
    uuid id PK
    text prenom
    text email
    text sujet
    text numero_commande "texte saisi facultatif"
    uuid commande_id FK "facultatif, ON DELETE SET NULL"
    text message
    text reply_body
    timestamptz replied_at
    timestamptz notified_at
    timestamptz created_at
  }
  liste_attente {
    uuid id PK
    text email "normalisé, dédoublonné"
    text source "achat, formulaire, newsletter"
    text langue "fr ou en"
    uuid confirmation_token UK
    uuid unsubscribe_token UK
    timestamptz confirmed_at
    timestamptz confirmation_sent_at
    timestamptz created_at
  }
  rate_limits {
    text action PK
    text ip_hash PK "HMAC-SHA256, jamais IP brute"
    timestamptz window_start PK
    integer attempts
    timestamptz created_at
    timestamptz updated_at
  }
  user_roles {
    uuid id PK
    uuid user_id FK
    app_role role "admin ou user"
  }
  auth_users {
    uuid id PK "comptes gérés par Supabase Auth"
  }
```

## Relations et accès

- Une commande appartient à une ligne de stock. `commandes.product_id` a pour valeur par défaut `la_casquette` ; les commandes antérieures sont renseignées. Un index couvre cette clé étrangère.
- Un message peut correspondre à une commande. Le déclencheur `link_contact_commande` recherche son `order_number` à partir d'un numéro entier, éventuellement précédé de `LP-` ou `#` (ex. LP-0037). Un texte arbitraire ou un numéro inexistant conserve `commande_id = NULL`. Les messages historiques ne sont pas réécrits. La suppression d'une commande enlève le lien, pas le message. Un index couvre cette clé étrangère.
- Aucun lien artificiel n'est ajouté entre les comptes administrateurs et les commandes ou la liste d'attente. Les acheteurs n'ont pas besoin de compte.
- RLS reste activé sur les six tables. Les commandes, messages et inscriptions sont réservés au serveur avec la clé de service, après les validations appropriées. Les clients n'y ont aucun accès direct. La ligne de stock publique est limitée au produit `la_casquette` et aux colonnes du compteur ; un utilisateur connecté ne peut lire que ses propres rôles. Les compteurs de limitation ne sont jamais accessibles aux clients.

## Règles atomiques et rétention

- `join_waitlist` normalise l'e-mail, dédoublonne et réserve l'envoi de confirmation. Les origines formulaire et newsletter attendent le double opt-in ; l'achat consenti confirme immédiatement. Seules les inscriptions confirmées sont comptées et exportées.
- Les commandes sont dédoublonnées par session Stripe dans le webhook signé. Le stock et les numéros de série sont attribués atomiquement après paiement ; ces ajouts ne modifient pas le stock.
- `consume_rate_limit` limite contact/liste d'attente/checkout/brouillons IA/résumé de commande à 5/5/20/30/30 tentatives par heure.
- `purge_retention` s'exécute chaque nuit à 03:26 UTC. Messages de plus de 2 ans supprimés ; e-mail et adresse de commande effacés après 2 ans (date d'expédition, ou création en l'absence d'expédition) ; inscriptions non confirmées de plus de 30 jours supprimées. Les autres données de commande sont conservées.
- La liaison message–commande, le défaut produit, le double opt-in/dédoublonnage newsletter, `ON DELETE SET NULL` et la purge ont été vérifiés par `e2e/database-checklist.sql` (vérification manuelle, hors tests safe) dans une transaction annulée. Les commandes fictives utilisent un numéro explicite : aucun avancement du compteur de commandes. Aucune ligne fictive ne subsiste.
