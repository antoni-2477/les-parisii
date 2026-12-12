# Réponses assistées par l'IA aux messages « Bonjour »

## Ce que tu obtiendras
Dans Administration → Messages, sous chaque message :
1. Un bouton **« Proposer une réponse »** : l'IA rédige un brouillon dans une zone de texte que tu modifies librement. La zone est toujours là, même sans IA : tu peux écrire à la main.
2. Un bouton **« Envoyer »** : la réponse part au client par email depuis **bonjour@lesparisii.com**, objet « Re : » + sujet du message (ex. « Re : Ma commande »). Si le client répond, ça revient sur bonjour@lesparisii.com.
3. Après envoi : badge **« Répondu le 12/12/2026 à 11:52 »**, la réponse envoyée s'affiche sous le message, et le bouton d'envoi disparaît (pas de double envoi).
4. Erreurs claires : « L'IA n'a pas pu proposer de réponse. Écris la tienne ci-dessous. » / « L'envoi a échoué, ta réponse est conservée. Réessaie. » Le texte saisi n'est jamais perdu.

## Le ton de l'IA
- Tutoiement, 2 à 5 phrases, chaleureux et simple, zéro marketing ni formule toute faite (liste de formules interdites : « Nous accusons bonne réception », « N'hésitez pas… », etc.).
- Commence par « Bonjour <prénom>, », signe « Antoni — Les Parisii ».
- Écrit dans la langue du message reçu (français ou anglais).
- N'invente jamais : date de livraison, suivi, remboursement inconnus → repère entre crochets, ex. [numéro de suivi].
- Connaît les infos du site : 100 % coton, série 01 de 100 pièces numérotées, 45 €, expédition sous 48–72 h, Mondial Relay offert ou Colissimo 4,90 €, retours sous 14 jours à ta charge, casquette retournée jamais remise en vente. Ces infos sont lues depuis les réglages existants du site (prix, livraison, retours), donc elles restent justes si tu les modifies.
- S'adapte au sujet (commande, retour, presse, autre) et reprend le numéro de commande s'il est fourni.

## Points à noter
- L'envoi depuis bonjour@lesparisii.com fonctionne si le domaine lesparisii.com est validé dans Resend (même condition que les autres emails).
- Chaque proposition consomme un peu de crédit IA de ton espace Lovable.

## Détails techniques
- Migration : `messages_contact` + `reply_body text`, `replied_at timestamptz` (nullable, additif). Table toujours service-role-only.
- `src/lib/contact-reply.ts` (pur, testable) : `buildReplyPrompt(message, facts)` (instructions + faits issus de `capProduct` et `src/lib/shipping.ts`), `replySubject(sujet)`, `replyEmailHtml(body)` (échappé, noir et blanc comme les autres emails), `checkDraft(text)` (salutation, signature, longueur, formules interdites) pour les tests.
- `src/lib/contact.functions.ts` : `draftContactReply({ id })` et `sendContactReply({ id, body })` avec `requireSupabaseAuth` + `has_role` admin (même contrôle que `listContactMessages`, extrait en helper `assertAdmin`). L'envoi refuse un message déjà répondu, passe par `sendEmail` avec un expéditeur `Les Parisii <bonjour@lesparisii.com>` (paramètre `from` optionnel ajouté), idempotence `reply-<id>`, puis enregistre `reply_body`/`replied_at`. `listContactMessages` renvoie aussi ces colonnes.
- IA : `@lovable.dev/ai-gateway`, modèle par défaut (openai/gpt-6-astra, Responses), appel en streaming lu jusqu'au bout côté serveur, gestion `GatewayError` (crédits, limite, erreur) en messages français. Clé uniquement côté serveur.
- UI : composant `ContactReply` dans `dashboard.admin.tsx` (textarea, deux boutons, états chargement/erreur).
- Tests (vitest) : prompt contenant tutoiement, langue, règle anti-invention et faits ; `checkDraft` rejette formules interdites / mauvaise signature ; restriction admin (fonctions refusent un non-admin, mock de `has_role`) ; objet « Re : » ; échappement HTML. Un test d'évaluation optionnel appelle réellement l'IA sur un message FR et EN (vérifie langue, salutation, signature, présence de crochets plutôt qu'une date inventée).
