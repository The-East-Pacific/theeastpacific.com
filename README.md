# TEP Web

SvelteKit monorepo for TEP's main websites.

## Apps

- `apps/news` - theeastpacific.com
- `apps/portal` - tep.one (TEP Hub)
- `apps/network` - tep.network (Tep Network)
- `apps/ledger` - ledger.theeastpacific.com (public Discord archive)
- `apps/urth` - urth.tep.one (Urth Passport + Urth Snapshot pilot preview, password-gated)
- `packages/ui` - shared colors, fonts and site components

Brand colors and typography: https://tep.one/brand

## Development

```bash
npm install
npm run dev:news
npm run dev:portal
npm run dev:network
npm run dev:urth

# Everything
npm run check
npm run build
```

Each app is a static SvelteKit build deployed as a Cloudflare Worker:

```bash
cd apps/news && npm run build && npx wrangler deploy
cd apps/portal && npm run build && npx wrangler deploy
cd apps/network && npm run build && npx wrangler deploy
cd apps/urth && npm run build && npx wrangler deploy
```

Worker names and domain routes are in each app's `wrangler.jsonc`.

### Urth preview gate

`apps/urth` (urth.tep.one) is password-protected while in development. The Worker in
`apps/urth/worker/index.js` runs before every request and checks the `SITE_PASSWORD`
Worker secret (set with `npx wrangler secret put SITE_PASSWORD` from `apps/urth`, or
through the `URTH_SITE_PASSWORD` GitHub Actions secret used by `Deploy Urth`). The
gate fails closed if the secret is missing. Rotating the password invalidates all
existing preview sessions.

To publish `urth.tep.one`, the `Deploy Urth` workflow needs `CLOUDFLARE_API_TOKEN` and
`CLOUDFLARE_ACCOUNT_ID` repository secrets for the TEP Cloudflare account that owns the
`tep.one` zone, in addition to `URTH_SITE_PASSWORD`. Without them the workflow builds
the app and skips the deploy with a warning. The Worker config uses a Cloudflare
Custom Domain route (`urth.tep.one`) so DNS and the certificate are created on deploy.

## Content

- News posts: `apps/news/src/content/blog` (synced from the forum)
- Latest forum topics: `apps/news/src/data/latest-topics.json`
- Portal docs: `apps/portal/src/content/docs`

Refresh content:

```bash
node apps/news/scripts/sync-discourse.mjs
node apps/news/scripts/fetch-forum-topics.mjs
```

GitHub Actions also refresh content and deploy the sites. They need `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` repository secrets.

## Other sites

- tep.li lives in [The-East-Pacific/url-shortener](https://github.com/The-East-Pacific/url-shortener) (Jekyll on GitHub Pages)
