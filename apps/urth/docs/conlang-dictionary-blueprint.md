# Conlang Forge — dictionary blueprint

This is the working data blueprint for the **Conlang Forge** on `urth.tep.one`.
It covers the language project, the personal dictionary, the procedural name
forge, local storage, exports and the backstage extraction recipe.

The public workbench is deterministic browser code. No AI model runs in it and
no user text is uploaded. A backstage helper may later propose **source-backed
rows for human review**; it never invents words or publishes anything.

## 1. What a user keeps

A user can keep one or more **language projects** in this browser. Each project
contains:

1. **Profile** — name, native name, description and source citation.
2. **Sound rules** — onsets, short vowels, long vowels, codas, place-name
   endings and two optional constraints.
3. **Grammar notes** — word order, stress, phonology, orthography and grammar.
4. **Dictionary** — words, phrases, affixes and names with meanings, examples,
   status and source.
5. **Name suggestions** — generated from the sound rules; only kept when the
   user explicitly adds one to the dictionary.

Projects and dictionaries are saved locally in the **Urth vault**: IndexedDB
database `urth-vault` (record `conlang.v1`), with a `localStorage` fallback if
IndexedDB is unavailable. The old `urth.conlang.workbench.v1` record is migrated
automatically on first load. Browser storage is still treated as a working shelf,
not an archive: the workbench shows a **Urth Folio** backup panel and encourages
regular export. Export is the durable backup and transfer path.

## 2. Dictionary entry shape

Every entry in the Dictionary tab uses the same fields, whether typed by hand,
imported, or proposed by a backstage extraction task.

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `id` | string | yes | Stable local id (`entry-…` in user data). |
| `headword` | string | yes | Word, phrase, affix or name as written in the language. |
| `gloss` | string | yes | English meaning(s); separate multiple senses with `;`. |
| `kind` | `word \| phrase \| affix \| name` | yes | Defaults to `word`. |
| `partOfSpeech` | string | no | Noun, verb, particle, honorific, etc. Free text with suggestions. |
| `romanization` | string | no | Pronunciation/transliteration if different from the headword. |
| `ipa` | string | no | IPA or a simple pronunciation note. |
| `notes` | string | no | Usage, register, dialect, etymology or warnings. |
| `example` | string | no | A sentence or line showing the entry in use. |
| `exampleTranslation` | string | no | English translation of the example. |
| `status` | `draft \| source-backed \| reviewed` | yes | Evidence state, not canon status. Defaults to `draft`. |
| `sourceLabel` | string | no | Page or collection label. |
| `sourceUrl` | string | no | Public source URL. |
| `sourceRevision` | string | no | Revision/version identifier when available. |
| `updatedAt` | number | yes | Unix milliseconds; set by the workbench. |

### Statuses

- **`draft`** — the user’s own working word or meaning. It may be changed,
  deleted or kept private.
- **`source-backed`** — the form or meaning comes from a cited public page and
  revision. The citation should travel with the entry. This still is not canon.
- **`reviewed`** — a conlanger has checked the entry. In the local workbench this
  is the user’s own marker; no global review board is implied.

### Source rules

- Source-backed rows cite public pages (for example TEPwiki) with a label, URL
  and revision where possible.
- The built-in Packilvanian starter cites
  `https://tep.wiki/wiki/Packilvanian_language`, revision `86085`.
- No private Discord messages, forum roleplay prose, or member DMs are imported.
- A missing gloss stays blank/draft rather than being filled by an invention.

### Example entry

```json
{
  "id": "pa-hamiy",
  "headword": "hamiy",
  "romanization": "",
  "ipa": "",
  "kind": "word",
  "partOfSpeech": "noun",
  "gloss": "blood",
  "notes": "Related to the Staynish haemo-.",
  "example": "",
  "exampleTranslation": "",
  "status": "source-backed",
  "sourceLabel": "Packilvanian language on TEPwiki",
  "sourceUrl": "https://tep.wiki/wiki/Packilvanian_language",
  "sourceRevision": "86085",
  "updatedAt": 1798675200000
}
```

## 3. Language project shape

```json
{
  "format": "urth-conlang-language",
  "version": 1,
  "exportedAt": "2026-12-31T00:00:00.000Z",
  "project": {
    "id": "lang-…",
    "name": "Untitled language",
    "nativeName": "",
    "description": "",
    "sourceLabel": "Original language project",
    "sourceUrl": "",
    "sourceRevision": "",
    "onsets": ["p", "t", "k"],
    "shortVowels": ["a", "e", "i", "o", "u"],
    "longVowels": [],
    "codas": ["m", "n", "s", "l", "r", "k", "t"],
    "nameEndings": [],
    "noNasalBeforeConsonant": true,
    "longVowelsNotFinal": true,
    "stress": "Penultimate syllable (default)",
    "wordOrder": "SVO",
    "phonologyNotes": "",
    "orthographyNotes": "",
    "grammarNotes": "",
    "lexicon": []
  }
}
```

A bare project object (without the `format` envelope) is also accepted on
import. Imported projects receive a fresh local id and are added alongside
existing projects; nothing is overwritten.

### Sound rules

- `onsets` — sounds that may start a syllable. Digraphs such as `sh` count as one
  item.
- `shortVowels` — short vowel sounds.
- `longVowels` — optional long vowel sounds.
- `codas` — sounds that may end a syllable.
- `nameEndings` — optional endings for place names (hyphens are stripped).
- `noNasalBeforeConsonant` — when true, nasal codas are restricted in the middle
  of generated names and stripped before consonant-initial endings.
- `longVowelsNotFinal` — when true, long vowels are only used in non-final
  syllables.

The Name forge puts one onset plus one vowel plus at most one coda per syllable,
so it stays within a two-consonant cluster (coda + next onset). It uses a
conservative subset of the profile rules and marks every generated name as
non-attested.

## 4. Export formats

### Urth Folio (whole archive)

The shared **Urth Folio** panel appears on both Character Builder and Conlang
Forge. A folio contains every character and every language in one
`urth-folio` version 1 record. It can leave the browser in four ways:

- **Publishable folio (`.html`)** — one self-contained, readable document with
  all character sheets and dictionaries, embedded data and no network calls.
  It can be opened offline, printed, published, or imported straight back into
  the workbench.
- **Backup (`.json`)** — the full folio record for safekeeping and re-import.
- **Restore code** — `URTH-FOLIO-1:g:<base64url>` (gzip compressed in modern
  browsers; `:u:` if compression is unavailable). Small enough for many
  characters, but large dictionaries can exceed comfortable forum message
  lengths; the UI warns when that happens.
- **Forum DM pack** — Discourse-ready Markdown containing a short summary and
  the restore code in a fenced block, ready to paste into a private message to
  yourself or a trusted archivist. No server or bot is involved, and the site
  never reads forum messages.

The panel also shows vault mode (IndexedDB or fallback), whether the browser
granted persistent storage, the last folio export time, and a “backup
recommended” reminder when local records changed since the last folio.

### Urth Courier (verified community saving)

The **Urth Courier** panel encrypts the same folio in the browser with HKDF +
AES-GCM and sends only ciphertext to the community GitHub archive through the
Urth Worker. Members verify with a maintainer invite code, which sets a signed
HttpOnly session cookie; no personal GitHub account is needed. A **Waybill**
(`URTH-WAY-2:<slot>:<masterKey>`) lets a verified member reopen the archive on
another device. The Worker holds the community GitHub token and never receives
the master key or plaintext. Local edits auto-upload a few seconds after typing
stops; the archive is checked on load, on focus, every minute and on “Sync now”.
If both sides changed since the last save, auto-sync pauses and the member
chooses which copy to keep. Full architecture, secrets and invite-code handling
are in [`urth-courier.md`](urth-courier.md).

### Per-language exports

- **Project JSON** — full profile plus dictionary; re-importable on another
  device or browser.
- **Dictionary CSV** — columns: `headword`, `romanization`, `ipa`, `kind`,
  `part_of_speech`, `meanings`, `notes`, `example`, `example_translation`,
  `status`, `source_label`, `source_url`, `source_revision`.
- **Dictionary Markdown** — readable language summary and grouped dictionary
  with source lines. Good for a wiki user page or forum post.

## 5. Backstage extraction recipe (planned/allowed AI boundary)

One self-hosted model (LFM3-1.7B on Modal) is shared by every backstage recipe.
A recipe is selected by task name; prompts and output schemas are fixed in code.
For Conlang Forge the task is **`conlang.extract_lexicon`**:

**Input**

```json
{
  "language": "Packilvanian",
  "focus": "word list and phrase tables"
}
```

**Public source**

- One or more public wiki pages, with title, revision id and URL, supplied by
  the maintainer CLI. Only public wikitext is sent.

**Output (strict JSON)**

```json
{
  "entries": [
    {
      "headword": "hamiy",
      "romanization": "",
      "ipa": "",
      "kind": "word",
      "partOfSpeech": "noun",
      "gloss": "blood",
      "notes": "",
      "quote": "exact text from the page",
      "sourceId": "S1"
    }
  ]
}
```

**Code checks before anything reaches a person**

- The source id exists in the supplied source list.
- The quote appears in that source’s wikitext (raw or markup-stripped).
- Entry fields match the allowed values and lengths.
- Unverified rows are dropped and counted.

**Human boundary**

- Output is a candidate report for a conlanger/maintainer, not a published
  dictionary.
- A person decides whether to keep, correct or reject a row.
- The model never invents a word to fill a gap, never marks canon, and never
  writes into the public site automatically.

## 6. What this blueprint deliberately does not do

- It does not make public AI features.
- It does not train on community content.
- It does not treat a local dictionary as official canon.
- It does not replace conlangers, wiki editors or Cartographers.
