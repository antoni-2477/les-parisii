# Reprise : réponses assistées par l'IA (dernière étape)

## Déjà fait
- Réponse envoyée et date de réponse enregistrées pour chaque message.
- Consignes de ton de l'IA, infos du site, rédaction du brouillon et envoi depuis bonjour@lesparisii.com (réservés à l'administrateur).

## Ce qui reste
1. **Section Messages de l'administration**, sous chaque message :
   - bouton « Proposer une réponse » qui remplit une zone de texte modifiable (toujours visible, pour écrire à la main) ;
   - bouton « Envoyer » ;
   - après envoi : « Répondu le … à … » et la réponse affichée, sans bouton d'envoi ;
   - messages d'erreur clairs, texte saisi jamais perdu.
2. **Tests** : consignes (tutoiement, langue, règle anti-invention, infos du site), contrôle d'un brouillon (salutation, signature, formules interdites, longueur), objet « Re : », échappement de l'email, refus pour un non-administrateur.
3. **Vérifications** : vérification du code, tests, un vrai brouillon IA sur un message français et un anglais, et affichage dans l'administration.

## Détails techniques
- Composant `ContactReply` dans `src/routes/_authenticated/dashboard.admin.tsx` (useServerFn + useMutation, invalidation de `contact-messages`).
- Tests dans `src/test/contact-reply.test.ts` ; `assertAdmin` testé avec un client `has_role` simulé.
- Règle ajoutée à AGENTS.md : brouillons IA générés côté serveur via `src/lib/contact-reply.server.ts`, envoi uniquement après validation manuelle.
