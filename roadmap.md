# Bascule vers le Supabase externe
- [x] Recréer le schéma 0000–0011 et initialiser la Série 01 à 100 casquettes.
- [x] Conserver Stripe intégré en test et vérifier son ouverture ainsi que le chemin d’écriture avec la clé serveur externe.
- [ ] Valider un paiement test complet et la réception de son webhook (action de test restante).
- [x] Remplacer le passage par le connecteur Resend par l’API Resend directe.
- [ ] Ajouter RESEND_API_KEY dans les secrets puis tester un envoi réel (clé requise).
- [x] Désactiver uniquement la génération IA des brouillons, en gardant les réponses manuelles.
- [x] Vérifier la base, les 65 tests et le site, puis lister les réglages Supabase restants.

# Page produit
- [x] Créer la fiche avec les quatre photos, miniatures et agrandissement.
- [x] Relier les accès depuis l’accueil et le menu.
- [x] Vérifier sur ordinateur et téléphone.
- [x] Afficher les conditions confirmées : coton 100 %, expédition sous 48–72 h, retours offerts sous 14 jours.

# Authentification
- [x] Activer l’inscription avec vérification et Google.
- [x] Créer la connexion, le rappel et la réinitialisation du mot de passe.
- [x] Protéger /dashboard et ses sous-pages avec retour vers /login.
- [x] Vérifier une session réelle, la déconnexion et les accès protégés sur ordinateur et téléphone.

Vérification restante : réception et ouverture des emails, et autorisation Google avec un compte réel, non exercées ici.
# Commandes et expédition
- [x] Notifications privées de vente et alertes uniques à 10 et 0 casquettes.
- [x] Enregistrer les commandes payées et envoyer la confirmation (Resend, contact@lesparisii.com).
- [x] Page Commandes : numéro de suivi, transporteur, « Marquer comme expédiée » + email « Ta casquette est partie ».
- [x] Domaine lesparisii.com déclaré vérifié dans Resend par le propriétaire.
