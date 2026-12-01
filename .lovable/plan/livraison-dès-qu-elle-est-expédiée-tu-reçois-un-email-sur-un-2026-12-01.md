# Livraison : « Dès qu'elle est expédiée, tu reçois un email… » sur une seule ligne

## Ce qui change
- Dans le paragraphe d'expédition de la page Livraison, « Dès qu'elle est expédiée, tu reçois un email avec ton numéro de suivi. » s'affiche d'un seul tenant, sur la même ligne.
- Le bloc de texte de la page est légèrement élargi pour que cette phrase tienne sur une ligne sur ordinateur.
- Les autres retours à la ligne voulus restent en place (après « depuis Paris. » et après « protège sa forme. »).
- Sur mobile, la phrase revient naturellement à la ligne si l'écran est trop étroit.

## Détails techniques
- `src/routes/livraison.tsx`, ligne 40 : supprimer le `<br />` entre « Dès qu'elle est expédiée, » et « tu reçois… ».
- Conteneur du contenu : passer de `max-w-2xl` à `max-w-3xl`, pour que toute la page reste alignée (titre, tarifs, textes).
- Vérification dans le navigateur à 1280 px et 1717 px : la phrase tient sur une seule ligne.
