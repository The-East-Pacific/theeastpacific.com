# Urth backstage AI review (Modal + LFM3)

This folder is a **maintainer-only backstage helper**. Nothing here is wired into
the public website, and no AI output is published automatically.

- **Model:** `LiquidAI/LFM3-1.7B` served with vLLM 0.34.0 (native LFM3 support).
- **Hardware:** one L4 GPU, scale-to-zero (`min_containers=0`), 2-minute
  scaledown window, vLLM sleep mode + Modal GPU memory snapshot for faster
  later cold starts.
- **Access:** private by default; requires a Modal Proxy Token. Only a
  maintainer CLI (`backstage_review.py`) calls it.
- **Input:** one public TEPwiki article revision, truncated to 18,000
  characters of wikitext. No Discord, forum, member, or private data.
- **Output:** up to four candidate review notes, each with an exact quote. The
  CLI verifies every quote against the page text and drops unverified ones.
  A maintainer reads the candidates by hand; nothing is applied to the site,
  the cards, or TEPwiki.
- **Privacy:** vLLM access/request logging is disabled; the app does not log
  prompts or bodies.

## Deploy

Requires the Modal CLI and a login to the TEP workspace (`modal token new`, or
`MODAL_TOKEN_ID` / `MODAL_TOKEN_SECRET` in the environment).

```bash
modal deploy apps/urth/modal/app.py
```

The first deploy builds the image and downloads LFM3 weights into the
`urth-lfm3-hf-cache` Volume. Record the printed Server URL
(`https://<workspace>--urth-ai-...modal.direct`). Memory snapshots are created
over the first few cold starts.

### Smoke test

```bash
modal run apps/urth/modal/app.py::test
```

## Run the backstage helper

Create a Modal Proxy Token for the workspace (Modal dashboard → Settings →
Proxy Tokens, or `modal workspace proxy-tokens create`), then export:

```bash
export MODAL_AI_URL="https://<workspace>--urth-ai-...modal.direct"
export MODAL_PROXY_TOKEN_ID="wk-..."
export MODAL_PROXY_TOKEN_SECRET="ws-..."
# optional: export MODAL_MODEL_NAME=lfm3
```

Run it against a public TEPwiki page:

```bash
python apps/urth/modal/backstage_review.py https://tep.wiki/wiki/Free_Pax_States
python apps/urth/modal/backstage_review.py Packilvania --out review-candidates.json
```

The output is a plain maintainer report. Adding `--out` saves the same result
as JSON with page revision metadata, verified findings, and the number of
unverified suggestions that were dropped.

## Cost / safety notes

- Modal Starter includes $30/month of compute credit. An L4 Server is billed
  per second while awake, including startup and the 2-minute scaledown window.
  Set a workspace budget/usage limit in Modal if you want a hard cap.
- Keep `min_containers=0` to avoid idle GPU charges. The first request after
  idle can take several seconds while the Server restores or wakes; the CLI
  waits and reports a clear error if the container is still starting.
- Never send private or member-authored text through this helper. It is meant
  only for public TEPwiki articles.
