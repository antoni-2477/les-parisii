Corrections issues d'un audit de sécurité. Le site tourne sur Vercel (https://les-parisii.vercel.app), base Supabase laoxxocfyjmbmfddfmed. Ne touche ni au design ni aux textes existants, sauf ce qui est demandé au point 1. Ne modifie ni le stock ni les commandes existantes. Passe toute modification de base par une migration.

1. Page de confirmation de commande (getOrderSummary dans src/utils/payments.functions.ts) :
   - ne renvoie plus le nom complet ni l'adresse : seulement le prénom (premier mot du nom de livraison), la ville et le code postal, la quantité et le total ;
   - refuse les sessions Stripe créées il y a plus de 24 heures (message poli FR/EN : « Cette confirmation n'est plus disponible, tu as reçu le détail par email ») ;
   - ajoute la limitation par IP existante (assertWithinRateLimit), nouvelle action « order_summary », 30 par heure ;
   - adapte ConfirmationPage pour afficher « Prénom · Code postal Ville » à la place de l'adresse complète, sans autre changement.

2. Erreurs Stripe : getStripeErrorMessage ne doit plus renvoyer au navigateur le message brut, le type, le code ni l'identifiant de requête. Renvoie un message générique FR/EN (« Le paiement n'a pas pu démarrer. Réessaie dans un instant. ») et écris le détail complet seulement dans les logs serveur. Garde tels quels les messages de stock (« Série 01 épuisée », « Il reste seulement X casquette(s) »).

3. Nettoyage :
   - migration qui supprime la table public.users (vide et inutilisée) et la fonction private.is_admin (elle pointe vers une table admin_users qui n'existe pas), puis le schéma private s'il est vide ;
   - supprime src/integrations/lovable et retire @lovable.dev/cloud-auth-js de package.json, après avoir vérifié que rien ne les importe.

4. Secret dédié à la limitation : hashIpForRateLimit doit utiliser un nouveau secret RATE_LIMIT_SECRET au lieu de SUPABASE_SERVICE_ROLE_KEY. S'il est absent, reviens temporairement à l'ancienne clé et écris un avertissement dans les logs, pour que rien ne casse avant que je l'ajoute dans Vercel.

5. Durées de conservation (RGPD), par une tâche pg_cron quotidienne créée dans une migration :
   - messages_contact : suppression 2 ans après réception ;
   - commandes : 2 ans après l'expédition (ou après la commande si elle n'a jamais été expédiée), vide shipping_address et customer_email, en gardant le numéro, les montants, les dates et le nom pour la comptabilité ;
   - liste_attente : suppression des inscriptions jamais confirmées au bout de 30 jours.
   Affiche ces durées dans un court commentaire SQL. Ne supprime rien d'existant aujourd'hui (toutes les données actuelles sont plus récentes).

6. Ajoute des tests pour chaque point (données réduites et refus après 24 h, message d'erreur générique, nouveau secret avec repli, purge sur des données fictives), lance tous les tests, puis donne-moi : ce qui est fait, la variable à ajouter dans Vercel, et ce que tu n'as pas pu vérifier.