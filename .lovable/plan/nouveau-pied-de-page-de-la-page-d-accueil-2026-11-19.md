# Nouveau pied de page de la page d'accueil

Le pied de page actuel (petit logo + Instagram + Spotify) est remplacé par un pied de page complet, inspiré de votre exemple, dans le style du site (fond crème, textes noirs, Source Serif 4 pour les textes et Barlow Condensed en petites capitales pour les titres de colonnes).

## Contenu
**À gauche**
- Logo Les Parisii.
- Titre « NEWSLETTER », puis : « Inscrivez-vous pour recevoir des informations sur nos collections, nos offres exclusives et nos événements. »
- Champ « Email » encadré avec une petite flèche, et « S'abonner » à côté. Visuel seulement pour l'instant : un clic n'enregistre rien.

**À droite**
- En haut : « pays : France » avec un petit drapeau et une flèche, et « langue : Français » avec une flèche (affichage seulement).
- Trois colonnes de liens :
  - BESOIN D'AIDE ? — faq, livraison, retours, suivre votre colis, nous contacter
  - INFORMATIONS — cgv, politique de confidentialité
  - LES PARISII — la marque, nous rejoindre

**Tout en bas**
- À gauche : « lesparisii.fr » et « © copyright 2026 ».
- À droite : l'icône Instagram uniquement (Spotify est retiré).

Les liens sont visibles mais ne mènent encore nulle part, en attendant les pages correspondantes.

## Mobile
Les blocs s'empilent : logo et newsletter, puis pays/langue, puis les trois colonnes (deux par ligne), puis la ligne du bas.

## Détails techniques
- Nouveau composant `src/components/home/Footer.tsx`, utilisé dans `src/routes/index.tsx` à la place de l'ancien `<footer>`.
- Icônes lucide-react (`Instagram`, `ChevronDown`, `ChevronRight`) ; drapeau dessiné en 3 bandes CSS ; couleurs uniquement via les tokens existants.
- Champ e-mail dans un `<form>` dont l'envoi est bloqué (`preventDefault`).
