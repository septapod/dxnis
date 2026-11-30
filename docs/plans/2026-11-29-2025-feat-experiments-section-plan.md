---
title: Experiments section at dxn.is/experiments - Plan
type: feat
date: 2026-11-29
topic: experiments-section
artifact_contract: ce-unified-plan/v1
product_contract_source: ce-brainstorm
execution: code
---

# Experiments section at dxn.is/experiments - Plan

## Goal Capsule

- **Objective:** Brent, and the people he sends a link to, can see his experiments together, read the story of each one, and open the live experiment, on a phone or a laptop, while the section stays private and out of search engines.
- **Product authority:** Brent Dixon. He was away on November 29, 2026 and delegated the product calls to the showcase session ("do not wait for his go"). Each call is logged in the Key Decisions below with its reason, for him to change.
- **Means:** static pages in the dxn.is repo, generated from one JSON file per experiment, behind a Vercel Routing Middleware password gate.
- **Open blockers:** The live push to dxn.is waits on the four tests on a dxnis preview and the DXN.is session's review of the diff. The rewrites for live apps wait on each app's basePath build.

## Product Contract

### Summary

A password-gated Experiments section on dxn.is. The index lists every experiment with its status and last update. Each entry page tells the story (the problem, how it works, the lessons, where it stands, and dated updates) and opens the live experiment.

### Problem Frame

Brent builds experiments, mostly with AI, for credit unions and community finance. He wants to see them "in situ," on his phone, and send links "for feedback," with each experiment shared "as a learning tool, a way to share their thinking and exploration out loud" (Brent, November 29, 2026). Today each experiment lives at its own preview address with no shared front door, no story, and no dated record of what changed.

Research on 13 people and labs who work in public (`docs/showcase/research-2026-11-29.md` in the mcul-scanner `experiments-showcase` branch) found the patterns this section borrows: a status stated up front, a short scannable index, a dated log on each entry, the lesson written down, and a clear way to open the thing.

### Actors

- A1. Brent: checks each experiment as it changes and sends links for feedback.
- A2. A visitor: a credit union or community finance leader, collaborator, or possible partner who opened a link Brent sent, often on a phone.
- A3. An experiment agent: the Claude session that builds an experiment and keeps its entry current.

### Key Decisions

- **Hosting at dxn.is/experiments, with each live app rewritten under it.** (session-settled: user-approved, chosen over mi.dxn.is and over separate domains: Brent, November 29, "Yes, I want that setup," and "I definitely don't want to use mi.dxn.is for any of this.")
- **No state name in any title, slug, or link.** (session-settled: user-directed, chosen over state-labeled addresses: Brent, November 29, "I don't want a URL that includes Michigan.") Governs R4, R11.
- **Short, speakable slugs.** (session-settled: user-directed, chosen over hyphenated multi-word slugs: Brent, November 29, "I really don't like ... multiple strings of words strung together with dashes.") Governs R4.
- **Section name: Experiments.** Brent's own word, and "Labs" would repeat the firm's name. The IA mentor agreed.
- **Story first, app one level down.** The entry owns `/experiments/<slug>` and a hosted app mounts at `/experiments/<slug>/app`, so a shared link lands on the story and cutting `/app` from an address leads back to it.
- **Static HTML from JSON, built in the dxn.is repo.** The section matches the site exactly, needs no framework, and an agent adds an entry by editing one data file. A checked-in build script validates every entry before it writes a page.
- **Status vocabulary: In progress, Ready to try, Paused, Retired.** Each has a one-line meaning shown on the index. Status describes the work; the Open button describes access.

### Requirements

**Index**
- R1. The index lists every experiment in one column, newest update first.
- R2. Each item shows its status, what it is (its format), its title, one sentence on what it does, and its last-updated date, and links to its entry.

**Entry page**
- R3. The first screen shows the status, the start and last-update dates, the newest update, and the Open action, or a sentence on when it will open.
- R4. The page answers four questions in order (the problem, how it works, the lessons, where it stands), then lists dated updates, newest first, with the latest three shown.
- R5. Every entry page links back to the index, and long pages carry a floating vertical "On this page" list the reader can hide, one button on a phone.

**Open it**
- R6. The Open action names what opens and says what it needs in one line.
- R7. A hosted app's Open link points at the app; an app under the section is at `/experiments/<slug>/app`.

**Updates by agents**
- R8. An agent adds or updates an entry by editing one JSON file and running the build; no showcase code changes.
- R9. The build refuses an entry that breaks a rule and names the file and field.

**Privacy**
- R10. Every page under `/experiments` requires the password DXN123, entered in any letter case; a wrong password is refused.
- R11. Every page under `/experiments` carries `X-Robots-Tag: noindex, nofollow` and a robots meta tag, `robots.txt` disallows `/experiments`, and no sitemap lists it.
- R12. Only PUBLIC-SAFE entries are stored.

**Look**
- R13. The section works at 390px with no sideways scroll and stays usable on a phone.
- R14. The section uses the dxn.is tokens, Plus Jakarta Sans and Inter with no serif, square corners, and text 16px or larger.

### Acceptance Examples

- AE1. **Covers R10.** A visitor opens `/experiments/scanner` with no cookie and sees the password page at that address. They enter "dxn123" and land on the scanner entry.
- AE2. **Covers R9.** An agent sets `"slug": "michigan"` and runs the build; it stops with a message naming the file and the slug rule, and no page changes.
- AE3. **Covers R3, R6.** On a 390px phone, the tracker entry's first screen shows "In progress," its dates, the newest update, and a sentence on when it opens.

### Scope Boundaries

- Deferred: grouping the index by status once it holds about ten entries.
- Deferred: the rewrites for live apps, until each app has a basePath build.
- Outside this work: a public launch without the password, analytics, and comments.

## Planning Contract

### Files

- `middleware.js`: the gate, matched to `/experiments` and below only.
- `vercel.json`: adds the X-Robots-Tag header blocks and keeps the two `/agents` redirects.
- `robots.txt`: adds `Disallow: /experiments`.
- `experiments/_entries/*.json`, `experiments/_build/build.mjs`, `experiments/experiments.css`, `experiments/experiments.js`, `experiments/README.md`, and the generated `experiments/index.html` and `experiments/<slug>/index.html`.

### Implementation Units

- U1. Gate and search-engine headers (R10, R11). Done.
- U2. Build script with entry checks (R8, R9, R12). Done.
- U3. Index and entry templates and styles (R1 to R7, R13, R14). Done, through the studio design pass.
- U4. Entries for the scanner, the tracker, and Brown M&M, with the owners rewriting theirs to the contract.
- U5. Rewrites for live apps, once each basePath build exists.

### Verification Contract

1. On the preview, a wrong password gets a 401 and DXN123 gets in (tool check, not code reading).
2. On the preview, `curl -I` shows `X-Robots-Tag: noindex, nofollow` on the index, an entry, the CSS, and the gate; the HTML carries the robots meta tag; `/robots.txt` disallows `/experiments`.
3. Playwright walks the gate, the index, an entry, and the Open link at 1440px and 390px.
4. `git diff origin/main...feat/experiments-showcase --stat` lists only the files above.

### Definition of Done

All four checks pass on the dxnis preview, the DXN.is session has reviewed the diff, and Brent has said yes to the merge.
