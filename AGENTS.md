<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Home page sections live in src/components/home/; image slots use the Placeholder component so real photos can be swapped in one place.
- Product pages use separate leaf routes and a reusable gallery under src/components/product/; this keeps photo interactions isolated from page content.
- Confirmed product facts live in src/lib/product.ts and have focused tests; checkout uses embedded direct Stripe sessions created server-side from those facts, never client-supplied prices.
- All dashboard routes belong under the client-only _authenticated gate, which validates getUser and redirects to /login; private server handlers must independently authenticate callers.
- AuthProvider owns the only session listener and recovery-session marker; auth accounts do not populate the unrelated public.users table.
- Sitemap: each route declares staticData.sitemap; /sitemap.xml is generated from the router so public pages are never forgotten.
- Waitlist (liste_attente) and stock are service-role-only tables; all access goes through src/lib/waitlist.functions.ts. Form signups need email double opt-in and only confirmed rows count/export; purchase consent confirms immediately. Emails are normalized for dedupe. Admin checks read the caller's own user_roles row through their RLS client, never the public has_role RPC.
- Stock (initial/sold/remaining) changes only via the atomic sell_stock RPC in the verified Stripe webhook after payment; oversold orders get commandes.hors_stock. Only the cap stock row is publicly readable (counter columns only) and in the realtime publication so the product counter updates live. Any future waitlist email must include /desinscription?token=<unsubscribe_token>.
- Admin role for the owner email is granted by an auth.users trigger after email confirmation.
- Orders (commandes) are recorded once per Stripe session in the webhook (upsert ignoreDuplicates); stock, waitlist and the confirmation email run only on first insert so webhook retries never double-count.
- Order and shipping emails call the Resend API directly (src/lib/email.server.ts) with RESEND_API_KEY from contact@lesparisii.com, as the owner chose; built from pure HTML builders in src/lib/orders.ts with escaped values.
- Series numbers (commandes.series_start/end) are assigned by the atomic sell_stock_numbered RPC in the webhook, so no two caps share a number; status a_expedier is displayed "Payée" (not renamed, to keep existing rows valid).
- Owner sale notifications run only after first order insertion in the verified webhook; claim_stock_alerts locks the stock row to claim thresholds once, restocking re-arms crossed thresholds, and email failures never interrupt customer confirmations.
- Stripe checkout sessions never set payment_method_types: dynamic payment methods keep Apple Pay/Google Pay on the same webhook path as cards.
- Contact messages (messages_contact) are service-role-only, inserted by sendContactMessage after zod + honeypot checks; the owner notification (Resend, reply_to = visitor) never blocks storing the message.
- Contact, waitlist, checkout and AI drafts share atomic hourly Postgres counters keyed by HMAC-SHA256 IP hashes (5/5/20/30 attempts); no raw IPs or in-memory serverless state. Stripe return URLs and waitlist email links come only from VITE_SITE_URL.
- Shipping rates live only in src/lib/shipping.ts (Stripe shipping_options carry metadata.shipping_id); the webhook stores commandes.shipping_method/shipping_amount and admin preselects the carrier from it, so prices change in one place.
- i18n: public-page copy lives only in src/i18n/fr.json and en.json (same keys, checked by src/test/i18n.test.ts); FR is the default at unprefixed URLs, EN under /en with translated slugs. The FR↔EN URL map is src/i18n/routes.ts (switcher, hreflang, links); page bodies are shared components in src/components/pages/ rendered by both route files. Admin/auth pages stay French.
- Order language: checkout passes locale + metadata.lang; the webhook stores commandes.langue and customer emails (src/lib/orders.ts EMAIL_TEXT) use it. Owner notifications stay French.
- AI reply drafts use the official Anthropic SDK server-side with ANTHROPIC_API_KEY and ANTHROPIC_MODEL (default claude-haiku-5-5), one checkDraft correction and a 30/hour limit; without the key, manual replies remain available. Replied messages cannot be re-sent.
- Stripe uses the official SDK with STRIPE_SECRET_KEY; derive the environment from its prefix and reject mismatches. STRIPE_WEBHOOK_SECRET verifies events before any order write; never route payments through Lovable.
- VERCEL or NITRO_PRESET=vercel selects Nitro's Vercel output; leave the Lovable preview target unchanged. Use Node 22 for consistent deployment.
- Vercel builds copy the original media from the private Supabase site-media bucket into static output and rewrite asset pointers at build time; visitors never depend on Lovable's asset proxy.
- VITE_SITE_URL is the canonical public origin for hreflang, sitemap and email image URLs; require it for Vercel builds so generated links never target the editor's hosting.
- Keep generated unused Lovable auth/cron helpers unreferenced; no runtime code may require Lovable credentials.
- Rate-limit IP hashes use RATE_LIMIT_SECRET (fallback to the service role key with a logged warning) so rotating Supabase keys never resets limits.
- The order confirmation summary returns only first name, postal code, city, quantity and total, refuses sessions older than 24 h and is rate limited; Stripe error details are logged server-side only.
- Retention (GDPR) runs nightly via pg_cron calling public.purge_retention(); change durations there only.
- E2E: Playwright lives in e2e/ (outside vitest's src/ include and tsconfig), runs only in GitHub Actions against Vercel; @safe tests never submit valid forms or pay, @full is manual and refuses pk_live keys.
- Axe/keyboard tests stay in e2e under @safe; attach axe results and never submit valid forms.
- Contact–order links are assigned by the database trigger from strict order numbers; indexed optional foreign keys preserve messages when an order is deleted.
