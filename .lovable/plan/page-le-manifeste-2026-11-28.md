# Page « Le manifeste »

Créer une page /manifeste, éditoriale et sobre, dans le même style que les pages « Les Parisii » et « Paris en cinq lettres ».

## Contenu (de haut en bas)
1. En-tête et fil d'Ariane habituels (Accueil / Le manifeste).
2. Grande photo pleine largeur de la femme adossée au mur (noir et blanc).
3. Le logo (monogramme + « LES PARISII ») mis en avant, centré sous la photo, en grand.
4. Titre « Le manifeste », puis votre texte mot pour mot, en colonne étroite centrée pour la lecture.
   - « New York a sa casquette. Paris n'en avait pas. » en grande phrase d'ouverture en italique.
   - « Nous portons le leur. » et « C'est un code… » légèrement mis en valeur.
   - « Paris a enfin son signe. » en grande phrase finale en italique.
5. Bouton « Découvrir la casquette » vers la page produit, puis le pied de page.

## Liens
- « Manifeste » dans le menu (ordinateur et mobile) et le bouton « Lire le manifeste » de l'accueil mènent à la nouvelle page.
- La page est ajoutée au plan du site.

## Détails techniques
- Héberger femme-mur.jpg et logo-parisii-trans-2.png avec lovable-assets.
- Nouvelle route src/routes/manifeste.tsx avec head() (titre, description, og) et staticData.sitemap: true.
- Mettre à jour Header.tsx, index.tsx et le test du plan du site (ajout de /manifeste).
