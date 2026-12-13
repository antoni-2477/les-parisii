# Image d'aperçu de partage — accueil et La Casquette (FR/EN)

Quand on partage l'accueil ou la page La Casquette (FR ou EN) sur WhatsApp, Instagram, X ou LinkedIn, l'aperçu montre la photo principale de la casquette (vue de face, gris). Rien d'autre ne change : ni le design, ni les textes, ni les autres pages.

## Étapes
1. Créer une copie de la photo principale recadrée en 1200 × 630 (JPEG léger, quelques centaines de Ko), la photo affichée sur la page restant l'originale.
2. Ajouter sur les 4 pages (`/`, `/la-casquette`, `/en`, `/en/the-cap`) : `og:image`, `og:image:width` = 1200, `og:image:height` = 630, `twitter:image`, avec une adresse absolue = VITE_SITE_URL + chemin de l'image.
3. Vérifier dans le navigateur les balises des 4 pages et qu'aucune autre page n'en reçoit ; build et tests.

## Détails techniques
- L'original `product-cap-front-gris.png` (2 Mo, format non 1200 × 630) est recadré avec ffmpeg dans /tmp puis publié en nouvel asset `src/assets/share-cap-front-1200x630.jpg.asset.json`.
- `pageHead()` (src/i18n/index.ts) reçoit une option facultative `image` ; seules les 4 routes concernées la passent. URL construite avec `SITE_URL` de src/i18n/routes.ts (VITE_SITE_URL sans slash final). La règle de __root.tsx (aucune image de partage à la racine) est respectée.
- Hébergement Vercel : le build copie les médias depuis le bucket privé `site-media`. La nouvelle image y est aussi déposée sous son nom pour que l'adresse fonctionne sur Vercel ; à vérifier après le prochain déploiement.
- Un petit test vérifie que l'adresse est absolue et basée sur VITE_SITE_URL.
