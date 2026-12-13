# Mise à jour en temps réel de la page Objectifs

## Ce qui change pour toi
- La page /dashboard/objectifs se recharge toute seule dès qu'une vente modifie le stock de la casquette.
- En secours, elle se recharge aussi toutes les 60 secondes.
- Une petite mention « Mis à jour à HH:MM » apparaît sous le titre « Objectifs », dans le style discret de l'administration.
- En quittant la page, l'écoute en direct et le rechargement automatique s'arrêtent.

## Ce qui ne change pas
- Aucune table n'est ouverte au public, aucune règle d'accès n'est modifiée, aucune migration.
- Le reste du tableau de bord, les textes et le design restent identiques.

## Détails techniques
- `src/routes/_authenticated/dashboard.objectifs.tsx` :
  - `useQuery` reçoit `refetchInterval: 60_000` (désactivé automatiquement au démontage).
  - Nouveau `useEffect` : canal Supabase Realtime unique sur `postgres_changes` UPDATE de `public.stock` filtré `product_id=eq.la_casquette` (seule ligne lisible publiquement, déjà dans la publication) ; chaque événement appelle `invalidateQueries({ queryKey: KEY })`, donc les données passent toujours par le serveur réservé aux admins. Reconnexion : nouvelle invalidation. Nettoyage : `supabase.removeChannel(channel)`.
  - Mention « Mis à jour à » calculée depuis `q.dataUpdatedAt`, format `fr-FR` `HH:MM`, `aria-live="polite"`.
- Vérification : build, tests existants, et contrôle dans le navigateur que la page se charge sans erreur (vue admin connectée non testable sans compte de test).
