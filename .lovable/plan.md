# Brouillon IA vide : message clair et trace dans les logs

## Ce qui change
Quand l'IA renvoie encore un brouillon vide après la relance de correction, l'admin voit :
« L'IA n'a pas pu proposer de réponse pour ce message, écris ta réponse ci-dessous. »
au lieu de « service momentanément indisponible ». Le champ de réponse manuelle reste disponible. Rien d'autre ne change (erreurs de clé, quota, panne, limite et avertissement checkDraft inchangés).

## Détails techniques
- `src/lib/contact-reply.server.ts` :
  - nouvelle constante `EMPTY_DRAFT` avec le texte ci-dessus ;
  - `generateReplyDraft(m, messageId)` reçoit l'id du message (paramètre ajouté, `ReplyMessage` inchangé) ;
  - on garde la réponse Anthropic de la relance ; si `secondDraft` est vide : `console.warn("Anthropic reply draft empty", { messageId, stopReason: second.stop_reason, firstStopReason: first.stop_reason })` puis `return { error: EMPTY_DRAFT }`.
- `src/lib/contact.functions.ts` : `draftContactReply` passe `data.id` à `generateReplyDraft`.
- `src/test/contact-reply.test.ts` : un test « deux brouillons vides » vérifie le nouveau message et l'appel à `console.warn` avec l'id et le `stop_reason` ; les appels existants passent un id fictif.
- Lancer `bun run test` ; vérifier l'entrée de compilation.
