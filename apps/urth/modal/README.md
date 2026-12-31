# Urth AI cross-check (Modal + LFM3)

`apps/urth/modal/app.py` deploys the optional AI cross-check backend used by
Snapshot Check:

- **Model:** `LiquidAI/LFM3-1.7B` served with vLLM 0.34.0 (native LFM3 support).
- **Hardware:** one L4 GPU, scale-to-zero (`min_containers=0`), 2-minute
  scaledown window, vLLM sleep mode + Modal GPU memory snapshot for faster
  later cold starts.
- **Access:** private by default; requires a Modal Proxy Token. The Cloudflare
  Worker sends the token as `Modal-Key` / `Modal-Secret`.
- **Privacy:** the server receives only the public TEPwiki excerpt sent by the
  Worker. No request/access logging in vLLM; no application logs of prompts.

## Deploy

Requires the Modal CLI and a logged-in TEP workspace (`modal token new`, or
`MODAL_TOKEN_ID` / `MODAL_TOKEN_SECRET` in the environment).

```bash
modal deploy apps/urth/modal/app.py
```

The first deploy builds the image and downloads LFM3 weights into the
`urth-lfm3-hf-cache` Volume. Record the printed Server URL
(`https://<workspace>--urth-ai-urthaisever...modal.direct`). Memory snapshots
are created over the first few cold starts.

### Smoke test

```bash
modal run apps/urth/modal/app.py::test
```

## Connect the Worker

Create a Modal Proxy Token for the workspace (Modal dashboard → Settings →
Proxy Tokens, or `modal workspace proxy-tokens create`). Then set three
Cloudflare Worker secrets from `apps/urth`:

```bash
npx wrangler secret put MODAL_AI_URL          # Server URL, no trailing slash
npx wrangler secret put MODAL_PROXY_TOKEN_ID  # wk-...
npx wrangler secret put MODAL_PROXY_TOKEN_SECRET
npx wrangler deploy
```

Optional: `MODAL_MODEL_NAME` (defaults to `lfm3`, matching
`--served-model-name` in `app.py`).

For local development, put the same values in `apps/urth/.dev.vars` (ignored
by git) and run `npx wrangler dev`. Without those values, `/api/ai-check`
returns `503 ai_not_configured` and the Snapshot Check page shows a plain
"not connected in this deployment yet" message; the rest of the site works
normally.

## Worker flow

`POST /api/ai-check` receives `{ url, existing_codes }`:

1. Validates the TEPwiki article target and refetches the current revision.
2. Sends up to 18,000 characters of public wikitext to the Modal server with a
   fixed system prompt and a strict JSON schema.
3. Parses the response and rejects anything that is not a list of findings.
4. Verifies every finding's `quote` against the page wikitext (whitespace-
   normalised, raw or markup-stripped). Unverified findings are counted and
   dropped; at most four verified findings are returned.

The Worker keeps the Modal proxy token server-side, rate-limits AI checks
best-effort per connection, and never stores request bodies.

## Cost / safety notes

- Modal Starter includes $30/month of compute credit. An L4 Server is billed
  per second while awake, including startup and the 2-minute scaledown window.
  Set a workspace budget/usage limit in Modal if you want a hard cap.
- Keep `min_containers=0` to avoid idle GPU charges. The first request after
  idle can take several seconds while the Server restores or wakes; Snapshot
  Check tells the user to retry if the container is still waking.
- Do not send private or member-authored text to this endpoint. It is wired
  only to public TEPwiki article text.
