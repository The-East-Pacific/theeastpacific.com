# TEP Web

SvelteKit rebuild of the main TEP community sites, in one monorepo with a shared design system.

- `apps/news` - theeastpacific.com (blog and announcements)
- `apps/portal` - tep.one (community portal and docs)
- `packages/ui` - shared tokens, base styles, header/footer/section components

The renewal palette and fonts are the shared brand system:

- Official TEP palette: Desert Storm `#F2F2F0` (light), Ripe Lemon `#F5E423` (light accent), Jewel `#1A6F34` (main brand), Sea Nymph `#6EA7A1` (dark accent), Thunder `#281F24` (dark). Brand guide at `https://tep.one/brand`.
- Sora for body, League Spartan for headings, Climate Crisis for display lockups

Each app keeps its own information architecture; the shared package only provides tokens, primitives and site chrome.

## Local development

```bash
npm install

# Run one site
npm run dev:news
npm run dev:portal

# Build / check everything
npm run build
npm run check
```

Each app is a SvelteKit 3 project using `adapter-static` and prerendering.

## Content

News posts live in `apps/news/src/content/blog/*.md` and are synced from the forum's Administrative Announcements category:

```bash
cd apps/news
node scripts/sync-discourse.mjs
```

The sync writes frontmatter + Discourse HTML. It is safe to run repeatedly; posts that leave the category are pruned.

Portal docs live in `apps/portal/src/content/docs/**/*.md` (`worlds/<world>/<page>.md`, `community/<page>.md`). They are rendered with `marked`.

## Live sites

- News: `https://theeastpacific.com` and `https://www.theeastpacific.com` - live on Worker `tep-news`, routed through the existing Cloudflare zone (`theeastpacific.com/*`, `www.theeastpacific.com/*`). Existing DNS stays in place; removing the routes reverts to the old origin.
- TEP Hub: `https://tep.one` and `https://www.tep.one` - live tile hub on Worker `tep-portal` (`tep.one/*`, `www.tep.one/*` routes). Tiles link out to the Forum, TheEastPacific.com, TEPwiki, ChatTEP, TEP Links, Ledger, Discord, Tep Network and the East Pacific government areas.
- Tep Network: `https://tep.network` and `https://www.tep.network` - nonprofit landing page and BetterUnite donation embed on Worker `tep-network` (`tep.network/*`, `www.tep.network/*` routes).

Deploy from each app directory:

```bash
cd apps/news   && npm run build && npx wrangler deploy
cd apps/portal && npm run build && npx wrangler deploy
```

Worker names and zone routes live in each app's `wrangler.jsonc`. Earlier `tep-news-preview` / `tep-portal-preview` Workers still exist as previews. `tep.li` remains on its Jekyll/GitHub Pages setup.

## Updating a site

- Copy or layout: `apps/<app>/src/routes/*.svelte`
- Shared header/footer: `packages/ui/src/components/*`
- Shared tokens/base CSS: `packages/ui/src/tokens.css`, `packages/ui/src/base.css`
- News post content: forum sync or direct edits in `apps/news/src/content/blog`
- Portal docs: edit Markdown in `apps/portal/src/content/docs`
- Then run `npm run check && npm run build` and deploy the app.

## Next steps

- Move the real domains (`theeastpacific.com`, `tep.one`) onto these previews once approved
- Migrate the docs sidebar/search (Pagefind) and the forum feed components from the Astro sites
- Port `tep.li` only if it ever moves off Jekyll; the Jekyll redirects can stay as-is
- Add Cloudflare deploy workflows or dashboard Git integration
