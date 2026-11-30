# Experiments section: how to add or update an entry

The Experiments section lives at `dxn.is/experiments`. It is password-gated (DXN123) and kept out of search engines. Each experiment is one JSON file. You never edit the HTML, CSS, or build script to add or change an entry.

## Files

| Path | What it is |
|---|---|
| `experiments/_entries/<slug>.json` | One file per experiment. An experiment's owner edits this file and nothing else. |
| `experiments/_build/build.mjs` | Checks every entry and writes the pages. No dependencies. |
| `experiments/index.html`, `experiments/<slug>/index.html` | Generated pages. Never edit them by hand. |
| `experiments/media/<slug>/` | The experiment's loop: `poster.jpg` (1600 by 1000), `peek-1600.mp4`, and `peek-960.mp4`. |
| `experiments/experiments.css`, `experiments/experiments.js` | Section styles and behavior, owned by the showcase session. |
| `middleware.js` (repo root) | The password gate. It runs only on `/experiments` and below. |

## Add or update an entry

1. Copy the template below into `experiments/_entries/<slug>.json`, or edit your existing file. Add a dated line to `updates` for every change a visitor would notice.
2. From the repo root, run `node experiments/_build/build.mjs`. A broken rule stops the build, and the message names the file and the field.
3. Run `node experiments/_build/build.mjs --check`. It passes when every entry is valid and the pages are current.
4. Commit your entry file and the regenerated pages by name (never `git add -A`) on `feat/experiments-showcase`, and push that branch for a preview. Nothing merges to `main` without the DXN.is session's review and Brent's yes.

## What gets published

Only entries with `"status": "ready"` get a card and a page. Anything else stays as data until it is ready. Cards and pages show the picture, the title, the one-sentence summary, and the Open button. Status, format, and dates stay in the data and never appear on the page (Brent, 2026-11-29: "None of that stuff is necessary").

## The loop

Every published experiment needs a short loop of the thing working. It is the first thing a visitor sees, and it plays when they point at the card (or scroll it into view on a phone).

- **Show it working.** Record the real app being used, with a visible cursor, or build a small scene that acts out what it does (Brown M&M's loop is a coded scene of one email being checked).
- **Shape.** 16 by 10, 8 to 17 seconds, no sound, and the last frame close to the first so the loop has no visible jump. The first frame is the poster, so start on the most telling moment.
- **Files.** Encode H.264 MP4 at 1600 and 960 wide (`-crf 25` and `-crf 26`, `-movflags +faststart`), and save frame one as `poster.jpg`. The showcase session's recorder is in its scratchpad; ask it to make the loop if you cannot.
- **Alt text.** `peek.alt` describes what the loop shows in one sentence.

## Entry rules

- **Slug.** The one word Brent would say aloud for the experiment: 3 to 12 lowercase letters, with no hyphens, digits, state names, or reserved words (`login`, `app`, `media`). It is the file name and the address, so `dxn.is/experiments/scanner` reads as "dxn dot is, experiments, scanner." Slugs are permanent. List likely mistypings in `aliases`.
- **No state in any title, summary, or link.** Every experiment is presented as built to scale (Brent, 2026-11-29). A state appears only inside the entry's text, as a fact such as the first state with data.
- **Confidentiality.** Only `PUBLIC-SAFE` entries go in the dxnis repo. A client-adjacent entry waits for the client's permission, through Brent. The password keeps casual visitors out, so nothing behind it may be confidential.
- **Voice.** First person, as Brent. Plain words, no em dashes, no superlatives, the Oxford comma. Frame the entry around what a reader learns from it. Michigan, client names, the newsletter, and AI for FIs never appear unless Brent approves the line.

## Fields

| Field | Required | What it holds |
|---|---|---|
| `slug` | yes | Matches the file name. See the slug rule. |
| `aliases` | no | Other spellings people may type, such as `["brown-mm", "brown"]`. Each becomes a page that forwards to the entry. |
| `title` | yes | The experiment's name, 60 characters or fewer. |
| `summary` | yes | One sentence for the index and the top of the entry, 200 characters or fewer. Say what it does for the reader. |
| `status` | yes | `ready` publishes it. `in-progress`, `paused`, and `retired` keep it unpublished. |
| `peek` | yes when `ready` | `{"alt": "..."}`: one sentence on what the loop shows. The loop files must exist in `experiments/media/<slug>/`. |
| `peek.stills` | no | Up to four moments, `[{"t": seconds, "caption": "..."}]`, shown under the loop; choosing one jumps the loop there. Captions are 60 characters or fewer, and each needs `still-<n>.jpg` (1200 by 750) cut from the loop at that time. |
| `tagline` | no | The card's one line, 70 characters or fewer. Without it the card shows `summary`. |
| `format` | no | A few words on what it is, such as `Web tool`. Kept for us; not shown. |
| `started` | no | `YYYY-MM-DD` or `YYYY-MM`. Kept for us; not shown. |
| `open` | yes when status is `ready` | `{"url", "label", "note"}`. `url` starts with `https://` or `/`. `label` names what opens ("Open the scanner"). `note` is optional and not shown. Use `null` when there is nothing to open yet. |
| `openPending` | yes when `open` is `null` | One sentence on when it will open. |
| `problem` | yes | Paragraphs for "What problem is this for?" |
| `approach` | yes | Paragraphs for "How does it work?" |
| `learned` | yes | Paragraphs for "What have I learned so far?" Include dead ends and surprises. |
| `stands` | yes | Kept for us; not shown. |
| `updates` | yes | `[{"date", "text"}]`, at least one. The newest date orders the grid; dates are not shown. |
| `links` | no | `[{"label", "url"}]`. Kept for us; not shown yet. |
| `confidentiality` | yes | Must be `PUBLIC-SAFE`. |
| `maintainer` | yes | Who keeps this entry current (not shown on the page). |

A paragraph is a string. A bulleted list is `{"list": ["...", "..."]}`. Inside any paragraph, `[text](https://...)` or `[text](/path)` makes a link. Everything else is shown as plain text.

## Template

```json
{
  "slug": "example",
  "aliases": ["sample"],
  "title": "Example experiment",
  "summary": "One sentence on what it does for the reader.",
  "peek": { "alt": "One sentence on what the loop shows." },
  "status": "ready",
  "open": { "url": "/experiments/example/app", "label": "Open the example" },
  "problem": ["Who has the problem, and what gets in their way."],
  "approach": ["What I built and how it works.", { "list": ["One thing it shows.", "Another thing it shows."] }],
  "learned": ["What surprised me, what failed, and what I would do next."],
  "stands": ["Where it stands today, in one or two sentences."],
  "updates": [{ "date": "2026-11-29", "text": "Started." }],
  "links": [{ "label": "Source on GitHub", "url": "https://github.com/..." }],
  "confidentiality": "PUBLIC-SAFE",
  "maintainer": "the session or person who keeps this current"
}
```

## Live apps under the section

An experiment hosted on its own Vercel deployment can load under `dxn.is/experiments/<slug>/app` through a rewrite in `vercel.json`, with its app's basePath set to `/experiments/<slug>/app`. The experiment's owner sets the basePath; the showcase session adds the rewrite. The password gate covers that path too.
