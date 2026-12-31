#!/usr/bin/env python3
"""Urth backstage task runner — one self-hosted model, many fixed recipes.

Maintainer-only. This is NOT wired into the public website and nothing it
produces is published automatically.

Examples:
  python apps/urth/modal/backstage.py snapshot.review https://tep.wiki/wiki/Free_Pax_States
  python apps/urth/modal/backstage.py conlang.extract_lexicon Packilvanian_language --out lexicon.json
  python apps/urth/modal/backstage.py chronicle.extract_events "Great Morstaybishlia" --out chronicle.json
  python apps/urth/modal/backstage.py founding.review "Free Pax States" "Tarlise" --input sketch.json

Environment:
  MODAL_AI_URL               deployed Modal Server URL, no trailing slash
  MODAL_PROXY_TOKEN_ID       Modal proxy token ID (wk-...)
  MODAL_PROXY_TOKEN_SECRET   Modal proxy token secret
  MODAL_MODEL_NAME           optional; defaults to "lfm3"
"""

from __future__ import annotations

import argparse
import json
import os
import pathlib
import re
import sys
import urllib.error
import urllib.parse
import urllib.request

from tasks import RECIPES, build_request, get_recipe, verify_output

WIKI_HOSTS = {"tep.wiki", "www.tep.wiki"}
WIKI_API = "https://tep.wiki/w/api.php"
BLOCKED_NAMESPACE = re.compile(
    r"^(special|file|image|media|category|user|user talk|talk|template|template talk|"
    r"help|help talk|mediawiki|mediawiki talk|module|module talk|draft|draft talk|forum|forum talk):",
    re.I,
)


def parse_target(value: str) -> str:
    raw = value.strip()
    if not raw:
        raise ValueError("Paste a TEPwiki article link or title.")
    if len(raw) > 600:
        raise ValueError("Input is too long.")
    title = raw
    looks_like_link = bool(re.match(r"^https?://", raw, re.I) or re.match(r"^(www\.)?tep\.wiki/", raw, re.I))
    if looks_like_link:
        parsed = urllib.parse.urlparse(raw if re.match(r"^https?://", raw, re.I) else "https://" + raw)
        if (parsed.hostname or "").lower() not in WIKI_HOSTS:
            raise ValueError("Only TEPwiki links (tep.wiki) are supported.")
        match = re.match(r"^/wiki/(.+)$", parsed.path)
        if match:
            title = urllib.parse.unquote(match.group(1))
        else:
            query = urllib.parse.parse_qs(parsed.query)
            if parsed.path.lower() == "/w/index.php" and query.get("title"):
                title = query["title"][0]
            else:
                raise ValueError("Use an article link like https://tep.wiki/wiki/Free_Pax_States.")
    title = re.sub(r"\s+", " ", title.replace("_", " ")).strip()
    if not title or len(title) > 200:
        raise ValueError("That page title is not valid.")
    if BLOCKED_NAMESPACE.match(title):
        raise ValueError("Only article pages can be fetched (not talk, user, file, template or special pages).")
    if re.search(r"[<>\[\]{}|#]", title):
        raise ValueError("That page title contains characters that cannot be fetched.")
    return title


def fetch_page(title: str) -> dict:
    params = {
        "action": "query",
        "prop": "revisions",
        "rvprop": "ids|timestamp|content",
        "rvslots": "main",
        "titles": title,
        "format": "json",
        "formatversion": "2",
        "redirects": "1",
    }
    url = WIKI_API + "?" + urllib.parse.urlencode(params)
    request = urllib.request.Request(url, headers={"User-Agent": "UrthBackstageTasks/1.0 (maintainer tool)"})
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            data = json.loads(response.read().decode("utf-8"))
    except urllib.error.URLError as exc:
        raise RuntimeError(f"Could not reach TEPwiki: {exc.reason}") from exc
    pages = data.get("query", {}).get("pages", [])
    if not pages or "missing" in pages[0] or not pages[0].get("revisions"):
        raise RuntimeError(f"No TEPwiki article found for {title!r}.")
    page = pages[0]
    revision = page["revisions"][0]
    canonical = page["title"]
    return {
        "title": canonical,
        "revid": revision["revid"],
        "timestamp": revision["timestamp"],
        "wikitext": revision.get("slots", {}).get("main", {}).get("content", ""),
        "wiki_url": "https://tep.wiki/wiki/" + urllib.parse.quote(canonical.replace(" ", "_")),
        "revision_url": "https://tep.wiki/index.php?"
        + urllib.parse.urlencode({"title": canonical, "oldid": revision["revid"]}),
    }


def extract_json(text: str):
    cleaned = text.strip()
    cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned, flags=re.I)
    cleaned = re.sub(r"\s*```$", "", cleaned).strip()
    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        start, end = cleaned.find("{"), cleaned.rfind("}")
        if start == -1 or end <= start:
            return None
        try:
            return json.loads(cleaned[start : end + 1])
        except json.JSONDecodeError:
            return None


def call_model(payload: dict, timeout: int = 180) -> dict:
    base_url = os.environ.get("MODAL_AI_URL", "").strip().rstrip("/")
    token_id = os.environ.get("MODAL_PROXY_TOKEN_ID", "").strip()
    token_secret = os.environ.get("MODAL_PROXY_TOKEN_SECRET", "").strip()
    if not base_url or not token_id or not token_secret:
        raise RuntimeError(
            "Set MODAL_AI_URL, MODAL_PROXY_TOKEN_ID and MODAL_PROXY_TOKEN_SECRET before running this tool."
        )
    request = urllib.request.Request(
        base_url + "/v1/chat/completions",
        data=json.dumps(payload).encode("utf-8"),
        method="POST",
        headers={
            "Content-Type": "application/json",
            "Modal-Key": token_id,
            "Modal-Secret": token_secret,
        },
    )
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            data = json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", "replace")[:300]
        raise RuntimeError(f"Modal server returned HTTP {exc.code}: {detail}") from exc
    except urllib.error.URLError as exc:
        raise RuntimeError(f"Could not reach the Modal server: {exc.reason}") from exc
    content = data.get("choices", [{}])[0].get("message", {}).get("content", "")
    if isinstance(content, list):
        content = "".join(part if isinstance(part, str) else part.get("text", "") for part in content)
    if not isinstance(content, str) or not content.strip():
        raise RuntimeError("The model returned no content.")
    parsed = extract_json(content)
    if not isinstance(parsed, dict):
        raise RuntimeError("The model returned output that did not match the expected JSON object shape.")
    return parsed


def run_task(task_name: str, source_targets: list[str], input_data: dict, out_path: pathlib.Path | None) -> int:
    recipe = get_recipe(task_name)
    fetched_titles: set[str] = set()
    sources: list[dict] = []
    for target in source_targets:
        title = parse_target(target)
        if title.casefold() in fetched_titles:
            continue
        fetched_titles.add(title.casefold())
        page = fetch_page(title)
        sources.append({"id": f"S{len(sources) + 1}", **page})
    if not sources:
        raise RuntimeError("At least one public TEPwiki source is required.")

    served_model_name = os.environ.get("MODAL_MODEL_NAME", "lfm3")
    payload = build_request(task_name, input_data, sources, model=served_model_name)
    raw = call_model(payload)
    verified, dropped = verify_output(task_name, input_data, sources, raw)

    print(f"Task: {recipe.name} — {recipe.description}")
    print("Sources:")
    for source in sources:
        print(f"  {source['id']}: {source['title']} (revision {source['revid']})")
    print(f"Model: LFM3-1.7B via Modal ({served_model_name})")
    print(f"Dropped unverified suggestions: {dropped}")
    print()
    print(json.dumps(verified, ensure_ascii=False, indent=2))
    print()
    print("Backstage candidates for maintainer review only. Nothing has been applied or published.")

    report = {
        "task": recipe.name,
        "description": recipe.description,
        "model": "LFM3-1.7B",
        "served_model_name": served_model_name,
        "warning": "AI-generated candidates for maintainer review only; not applied or published.",
        "input": input_data,
        "sources": [
            {
                "id": source["id"],
                "title": source["title"],
                "revid": source["revid"],
                "timestamp": source["timestamp"],
                "wiki_url": source["wiki_url"],
                "revision_url": source["revision_url"],
            }
            for source in sources
        ],
        "result": verified,
        "dropped_unverified": dropped,
    }
    if out_path:
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"Report written to {out_path}")
    return 0


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description="Run one allowlisted Urth backstage recipe against public TEPwiki pages."
    )
    parser.add_argument("task", help="recipe name: " + ", ".join(sorted(RECIPES)))
    parser.add_argument("sources", nargs="+", help="one or more TEPwiki article links or titles")
    parser.add_argument("--input", type=pathlib.Path, help="optional JSON file with structured task input")
    parser.add_argument("--existing-codes", default="", help="snapshot.review: comma-separated deterministic codes already flagged")
    parser.add_argument("--out", type=pathlib.Path, help="optional path for a JSON candidate report")
    args = parser.parse_args(argv)

    input_data: dict = {}
    try:
        if args.input:
            loaded = json.loads(args.input.read_text(encoding="utf-8"))
            if not isinstance(loaded, dict):
                raise ValueError("--input JSON must be an object.")
            input_data.update(loaded)
        if args.existing_codes:
            input_data["existing_codes"] = args.existing_codes
        return run_task(args.task, args.sources, input_data, args.out)
    except (ValueError, RuntimeError) as exc:
        print(f"Error: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
