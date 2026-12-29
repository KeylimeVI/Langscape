# Langscape hosting

Server side of **Langscape: Publish with Langscape**. Publishing requires signing in with Google or Discord at `/publish` (Publish Settings). Obsidian uploads a stored ZIP in the same format as **Export for Quartz**. The service builds it with pinned Quartz 5.5 and the [Langscape Quartz plugin](https://github.com/KeylimeVI/langscape-quartz), stores the result in R2 and serves it on a separate origin. Desktop local previews run directly on the user's machine and do not require an account.

| Part | File | Role |
| --- | --- | --- |
| Catalogue/API Worker | `worker.mjs`, `service.mjs`, `auth.mjs`, `stripe.mjs`, `publish-page.mjs` | Account-authenticated publishing API (`/api/site`, `/api/preview`, `/api/publish`), Google/Discord OAuth (`/auth/*`, `/api/account/*`), Publish Settings dashboard (`/publish`), Stripe account billing (`/api/account/billing/*`, `/api/billing/webhook`), legal pages (`/privacy`, `/terms`), public catalogue, snapshot clean-up cron |
| Sites Worker | `reader.mjs` | Serves live sites and 30-minute previews. No API, cookies or catalogue on this origin |
| Builder container | `runner/` | Builds one site at a time with no outbound network. See [runner/README.md](runner/README.md) |
| Moderation CLI | `admin.mjs` | Set plan (`free`/`paid`), delist, relist, suspend, restore |

D1 stores accounts, OAuth identities/sessions, sites, and snapshot indexes. R2 stores one immutable ZIP per snapshot; pages are served from byte ranges of it.

## Local development

Use Node 24 on Linux. Start the builder from `runner/` (see its README for setup), then the Worker from this folder:

```sh
(cd runner && npm ci && npm run setup && PORT=8788 npm start)
npm ci
npx wrangler d1 migrations apply langscape-local --local --config wrangler.local.jsonc
npm run dev                                 # http://127.0.0.1:8787
```

Sign in with Google or Discord at `http://127.0.0.1:8787/publish`, create a site, and click **Connect to Obsidian**. `npm test` runs the API, auth, billing, web dashboard, catalogue, preview, quota and moderation tests against Miniflare.

## Deploying to Cloudflare

This needs a Cloudflare account with Workers Paid (for Containers) and a running Docker daemon to build the image.

1. `npm ci`, then `npx wrangler login`.
2. `npx wrangler d1 create langscape` and copy the database ID into **both** `wrangler.jsonc` and `wrangler.reader.jsonc`. Apply the schema: `npx wrangler d1 migrations apply langscape --remote`.
3. `npx wrangler r2 bucket create langscape-snapshots`.
4. Set `CATALOGUE_ORIGIN` and `SITES_ORIGIN` to two **different** origins (for example the two `workers.dev` addresses) and `ABUSE_EMAIL` to a contact address. For one subdomain per site, set `SITE_DOMAIN` (for example `langscape.site`) on both Workers and route `*.langscape.site/*` to the Sites Worker. Never serve sites from the catalogue/API origin.
5. `npx wrangler deploy --config wrangler.reader.jsonc`, then `npm run deploy`.

Moderation & plans: `npm run admin -- delist|relist|suspend|restore <slug> --remote`, and `npm run admin -- plan <slug> free|paid --remote`. `suspend` takes the site offline immediately; `delist` hides it from the catalogue and blocks relisting; `plan` switches the site's owning account between Free (1 vault, default theme + "Made with Langscape" link) and Paid (up to 10 vaults, 1 GB per vault, custom site addresses, 11 theme presets, background image, sanitized custom CSS, and optional watermark removal).

## Stripe billing ($3/month & $24/year)

Account-level subscriptions (up to 10 vaults per Pro account) are handled by `stripe.mjs` via Stripe Checkout, Stripe Customer Portal, and signed webhooks:

1. Apply the billing migration (`0004_stripe_billing.sql`): `npx wrangler d1 migrations apply langscape --remote`.
2. In Stripe, create a **Langscape Publish Pro** product with two recurring USD prices: **$3/month** and **$24/year**. Put the two `price_...` IDs in `wrangler.jsonc` (`STRIPE_PRICE_MONTHLY`, `STRIPE_PRICE_YEARLY`).
3. Enable the **Stripe Customer Portal** (Settings → Billing → Customer portal) so subscribers can switch between monthly/yearly, update cards, or cancel.
4. Create a Stripe webhook endpoint pointing to `<CATALOGUE_ORIGIN>/api/billing/webhook` subscribed to:
   - `checkout.session.completed`
   - `checkout.session.async_payment_succeeded`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
5. Store secrets on the `langscape` Worker (never commit them):
   - `npx wrangler secret put STRIPE_SECRET_KEY`
   - `npx wrangler secret put STRIPE_WEBHOOK_SECRET`
6. Deploy the `langscape` Worker (`npm run deploy` with Docker so the `QuartzBuilder` container is preserved).

## Google & Discord OAuth accounts (up to 10 vaults on Pro)

User accounts live in `auth.mjs` (`0005_accounts_and_oauth.sql`, `0006_web_publish_settings.sql`) and are required for publishing (1 vault on Free, up to 10 vaults on Pro):

1. Apply migration `0005_accounts_and_oauth.sql`: `npx wrangler d1 migrations apply langscape --remote`.
2. Configure OAuth callback URLs on the primary API origin (`https://api.langscape.dev`):
   - Google: `https://api.langscape.dev/auth/google/callback` (scopes: `openid email profile`, Privacy Policy: `https://api.langscape.dev/privacy`, Terms: `https://api.langscape.dev/terms`)
   - Discord: `https://api.langscape.dev/auth/discord/callback` (scopes: `identify email`)
3. Put the public client IDs in `wrangler.jsonc` (`GOOGLE_CLIENT_ID`, `DISCORD_CLIENT_ID`) and store the secrets on the `langscape` Worker:
   - `npx wrangler secret put GOOGLE_CLIENT_SECRET`
   - `npx wrangler secret put DISCORD_CLIENT_SECRET`
4. Sign-in returns to Obsidian via `obsidian://langscape-auth?code=<64-hex>&origin=<origin>` (with a one-time copy-code fallback in the browser callback page).

## Limits

10,000,000-byte upload, 20 MiB / 750-file built site, 12 builds per site per hour, one build at a time, 30-second build timeout. Old snapshots are deleted by the cron trigger every 15 minutes.

> [!NOTE]
> The Cloudflare deployment itself hasn't been tested yet: `wrangler deploy --dry-run` validates the configuration, but the container image and Durable Object container API need a real account and Docker. Everything else was tested locally with `wrangler dev`, the Node builder and real Obsidian.
