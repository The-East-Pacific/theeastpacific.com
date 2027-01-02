# Urth AI plan

Last updated: 2 January 2027

## Ground rules

- Every public tool works without AI. Public AI, when added, is optional and
  fixed-task only: no public chat box, no free-form prompt, no automatic changes.
- Draft Room is the member worldbuilding workbench behind ChatTEP sign-in.
  Output is always a draft, not canon.
- Provider keys stay server-side. No prompts or answers are stored server-side.
- Draft Room uses its own provider keys and budgets, separate from ChatTEP. No
  duplicate free-provider accounts.
- "Fine tuning" means FAQ curation, retrieval, fixed prompts and few-shot
  examples, not training a model.
- Only public or maintainer-safe input goes to external providers: no private
  member data, Discord/forum prose or Courier content.

## Public tools

- **Neighbors** is live. Its optional `neighbors.brief` helper is implemented but
  disabled until the self-hosted Modal service is deployed and configured.
  - Model: `LiquidAI/LFM3-1.7B` on Modal (L4, vLLM).
  - One public TEPwiki page per call; exact quotes are verified against the
    fetched revision and invented fields are dropped.
  - Secrets: `MODAL_AI_URL`, `MODAL_PROXY_TOKEN_ID`, `MODAL_PROXY_TOKEN_SECRET`.
  - Not deployed yet; usage limits are planned but not wired.
- Other public AI options are planned as fixed tasks: Passport
  `passport.brief_places`, Character Builder `character.check`, Snapshot
  `snapshot.review`, Founding Office `founding.review`, Chronicle
  `chronicle.extract_events`.
- **Conlang Forge stays AI-free.**

## Draft Room

### Access

- Draft Room page and APIs require a ChatTEP session.
- ChatTEP handles Discord OAuth and the allowed-guild membership check, then
  redirects to Urth with a short-lived signed handoff token.
- Urth verifies the token, consumes its nonce in `DRAFT_ROOM_KV`, and sets a
  host-only `urth_draft_room_session` cookie (7 days).
- `DRAFT_ROOM_ENABLED=true` enables Draft Room; otherwise its paths return 404.
- Secrets: `DRAFT_ROOM_SSO_SECRET` (same in ChatTEP and Urth),
  `DRAFT_ROOM_SESSION_SECRET`, binding `DRAFT_ROOM_KV`.

### Current features

- **Worldbuilding FAQ** browser with search and category filters; 12 seed entries
  in `worldbuilding-faq.json`. FAQ browsing and search are free.
- **Worldbuilding Ask v1**: FAQ-grounded answers with citations, Copy answer and
  Download Markdown. No pasted notes yet.

### How Ask works

1. User enters a question (max 800 characters) and picks **Standard** or
   **Creative** when available.
2. The Worker scores the FAQ locally and selects up to 3 matching entries.
   Each entry contributes only its question, short answer and a trimmed detail
   excerpt. If nothing matches, it returns a deterministic FAQ note without
   calling AI or using fair use.
3. The Worker sends a fixed system prompt plus that context to the first
   available provider in the route.
4. The answer is labelled `AI draft. Not canon.` and returned with the FAQ
   citations used. Output is capped at 300 tokens.
5. No question or answer text is stored; only aggregate counters live in KV.

### Provider routes and budgets

| Mode | Order |
| --- | --- |
| Standard | CLōD -> AxForge -> SiliconFlow |
| Creative | Aion Labs -> AxForge -> SiliconFlow |

| Provider | Model currently set | Budget guard |
| --- | --- | --- |
| CLōD | `clod/qwen3p5-9b` | 50 requests + 200K tokens/day |
| Aion Labs | `aion-labs/aion-3.5` | 20K tokens/day |
| AxForge | `qwen3.8-flash-next` | 95K tokens/day + 2.85M/UTC month |
| SiliconFlow (global `.com`) | not set yet | default 50K/day + 1.5M/month until confirmed |

- Standard secrets: `CLOD_API_KEY`, `CLOD_MODEL`; `AION_API_KEY`, `AION_MODEL`;
  `AXFORGE_API_KEY`, `AXFORGE_MODEL`; optionally `SILICONFLOW_API_KEY`,
  `SILICONFLOW_MODEL` (base URL `https://api.siliconflow.com/v1`).
- Budgets reserve estimated tokens before a call, reconcile actual usage after,
  and refund failed calls. Exhausted providers are skipped, not retried.
- OVHcloud was removed from the lineup.
- Request timeout is 25 seconds. Provider base URLs can be overridden with
  `*_BASE_URL` env vars if needed.

### Fair usage

- 75 AI answers/day per Discord account, resets 00:00 UTC.
- 5-second per-user cooldown.
- 150 AI answers/day global guard.
- FAQ browsing, FAQ direct matches and deterministic tools stay free.
- No visible credit balance. Clear 429 messages cover per-user limit, cooldown
  and shared capacity.
- Env overrides: `DRAFT_ROOM_DAILY_AI_LIMIT`,
  `DRAFT_ROOM_GLOBAL_DAILY_LIMIT`, `DRAFT_ROOM_COOLDOWN_SECONDS`,
  `DRAFT_ROOM_MAX_OUTPUT_TOKENS`.

### Planned

1. **Climate guided mode**: structured inputs for latitude, coast/inland,
   winds, mountains, currents, elevation and seasons; deterministic checklist
   plus cited climate sketch, not a canon ruling.
2. Draft templates (nation, culture, religion, city, region, faction, character,
   treaty/conflict, timeline, flag description).
3. Rework/variant and worldbuilding checks.
4. Model bench with latency/cost comparison.
5. Optional maintainer-run FAQ proposal job and public-tool AI options later.

## Temporary private mode

The whole site is currently locked while modules are being built:

- `URTH_PRIVATE_MODE=true` gates every Urth page, API and asset.
- `URTH_PRIVATE_ACCESS_CODE` is set as a Worker secret (not in git). Visitors
  enter it once; a signed 7-day `urth_private_access` cookie is set. Wrong
  codes are rate limited per hashed IP.
- Without `URTH_PRIVATE_ACCESS_CODE`, private mode falls back to the ChatTEP
  session gate, with optional `URTH_PRIVATE_ALLOWED_IDS` for Discord user IDs.
- Draft Room still requires ChatTEP after the site code is entered, because Ask
  needs the Discord identity for fair use.
- Unset `URTH_PRIVATE_MODE` to reopen the public site.

## Key files

- Public AI: `worker/ai.js`, `worker/wiki.js`, `modal/app.py`, `modal/tasks.py`,
  `modal/backstage.py`
- Draft Room: `worker/draft-room.js`, `worker/draft-room-ask.js`,
  `worker/private-access.js`, `worker/index.js`
- Tests: `worker/ai.test.mjs`, `worker/draft-room.test.mjs`,
  `worker/draft-room-ask.test.mjs`, `worker/private-access.test.mjs`
- UI/data: `src/routes/ops/draft-room/+page.svelte`,
  `src/lib/data/worldbuilding-faq.json`
- ChatTEP sign-in: `chattep` repo `src/web.ts` (`/auth/draft-room`)
