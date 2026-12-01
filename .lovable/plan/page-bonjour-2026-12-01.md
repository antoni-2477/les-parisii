# Page « Bonjour »

## Ce que tu obtiendras
- Nouvelle page **/bonjour**, noir et blanc, aérée, avec l'en-tête et le pied de page du site.
- « Bonjour » devient un vrai lien dans le menu (ordinateur et mobile), et un lien « Bonjour » apparaît dans le pied de page.

## Contenu, dans l'ordre
1. **Bonjour.** puis : « Une question sur ta casquette, ta commande, ou juste envie de dire bonjour ? Écris-nous. On répond nous-mêmes, en général sous 48 h. »
2. **FAQ en accordéon**
   - Ma commande : expédiée sous 48–72 h, tu reçois un email avec le lien de suivi au départ du colis.
   - Taille : taille unique, réglable à l'arrière.
   - Retours : possibles sous 14 jours, frais de retour à ta charge. Une casquette retournée n'est jamais remise en vente.
   - Prochaines séries : lien vers l'inscription à la liste d'attente sur la page La Casquette.
3. **Formulaire** : prénom, email, sujet (Ma commande / Retour / Presse & collab / Autre), numéro de commande (affiché seulement pour « Ma commande »), message. Erreurs affichées champ par champ, champ piège invisible contre les robots. Sous le bouton : « Tes données servent uniquement à te répondre. Elles ne sont ni revendues ni utilisées pour de la publicité. »
4. **À l'envoi** : message enregistré, puis notification envoyée à **bonjour@lesparisii.com** avec l'adresse du client en « répondre à ». Le visiteur voit : « Bien reçu. On revient vers toi vite. » Si l'email de notification échoue, le message reste enregistré.
5. **En bas** : bonjour@lesparisii.com, lien Instagram @lesparisii, « Presse, boutiques, collabs : même adresse », liens Mentions légales et CGV.

## Retours : mise en cohérence
- Page produit, page de confirmation et email de confirmation : « Retours offerts sous 14 jours » devient « Retours sous 14 jours (frais à ta charge) ».

## Points à noter
- Les pages Mentions légales et CGV n'existent pas encore : leurs liens seront grisés, comme « Esprit », en attendant les textes.
- Tes messages seront aussi visibles dans l'espace administration (nouvelle liste « Messages », du plus récent au plus ancien).
- La notification part du même expéditeur que les emails de commande (contact@lesparisii.com) : elle n'arrivera que si le domaine est validé dans Resend.

## Détails techniques
- Table `messages_contact` (prenom, email, sujet, numero_commande, message, created_at) : RLS activée, aucune politique publique, accès `service_role` ; insertion via server function `sendContactMessage` (zod : prénom ≤ 100, email ≤ 255, message 10–2000, sujet en enum, honeypot vide sinon réponse « succès » silencieuse sans insertion). Lecture admin via `has_role`.
- `src/lib/email.server.ts` : `sendEmail` accepte un `replyTo` optionnel. Constructeur HTML pur `contactNotificationEmail` dans `src/lib/contact.ts` (valeurs échappées), idempotence sur l'id du message.
- Route `src/routes/bonjour.tsx` (`staticData.sitemap`, head titre/description) ; `Header.tsx` : `to: "/bonjour"` ; `Footer.tsx` : lien Bonjour, Instagram réel.
- `capProduct` : `returnShippingPaidByCustomer` ; textes mis à jour dans `la-casquette.tsx`, `commande/confirmation.tsx`, `orders.ts`.
- Tests : validation du formulaire (sujet, numéro requis seulement pour « Ma commande », honeypot), reply-to et échappement de la notification, mise à jour du test produit et du sitemap. Vérification Playwright de l'envoi et du message affiché.
