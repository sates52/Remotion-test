## FIRST - book work starts in the book's own worktree on CURRENT code (every harness, 2026-10-28)

Before ANY work on a book (Step 0 / NotebookLM prompt, "dosyalar hazir" / preview, storyboard, render, assembly), from
whatever checkout you were opened in - it may be the shared main checkout, many commits behind:

```
git fetch origin god-mode
git show origin/god-mode:scripts/book-start.js | node - --slug=<slug> --check     # then again without --check
```

It reads the CURRENT production code from origin (it needs nothing from the checkout it runs in), creates or resumes
`../wt-book-<slug>` pinned to origin/god-mode (locked, node_modules linked, the book's inputs copied) and prints where to
continue. Do ALL of that book's work THERE and follow THAT worktree's CLAUDE.md / AGENTS.md / skills - the copies in an
old checkout are stale (an old checkout produced crazy-rich-asians and the-lightning-thief on 80-commit-old engine code).
The ENGINE stays the book's pin; the preview PROCEDURE does not age with it: when `preview-state.js status` says the
procedure changed since the pin, follow origin's canonical skill (`git show origin/god-mode:.claude/skills/preview-hazirla/SKILL.md`).
A routine step is run without asking - `status` prints CONTINUE and the next command after every stage - and the turn never ends on CONTINUE (no wrap-up / ask tool, no "Devam edeyim mi?", no interim HAZIR DEĞİL report): it ends only at READY, at an OPERATOR stop, or while waiting for background agents.
A book already started elsewhere is refused, never migrated silently: its owner decides (keep it, or
`--adopt="<owner's reason>"` for a new pinned copy; the original stays untouched). A book that already HAS a pinned copy and must be made again on current code: `--restart="<owner's reason>"` (the old copy is retired under `-old-<pin8>`, kept, never deleted; only its inputs come over). A book with NO production work yet whose pin fell behind: book-start says so - report it; moving it is the operator's word (`--repin="<their reason>"`, refused once work exists).
A pinned book with work moves only for a TECHNICAL fix, on the operator's word: `scripts/maintenance-upgrade.js --from=<pin> --to=<origin sha> --operator-approved="<reason>"` (refuses any engine / planner change); to RENDER it with current tools without moving the pin: `render.js --book-root=<its worktree>` (skill render-deliver). Current tools for a book started in
the main checkout (render status, cloud assembly): `... | node - --launcher`, then run them in `../wt-production-base`
with `--book-root=<that checkout>`. Never fast-forward, reset, pull, stash or clean the shared main checkout.

## 🇺🇸 US Market & Language Invariant (STRICT)

- **Target Audience:** This YouTube channel strictly targets the **US market / English-speaking audience**.
- **All Content in English:** Every YouTube Publishing Kit (`youtube.md`, `youtube-meta.json`), video title, description, chapter timestamp, tag list, pinned comment, and thumbnail hook **MUST BE 100% IN ENGLISH**.
- **Never translate YouTube assets to Turkish:** Even when interacting with the operator in Turkish, **always provide and format the YouTube Publishing Kit in English**. Never output Turkish titles, descriptions, or chapter names.

## 🚫 Published books are FROZEN — improve the system for the books that come NEXT

- **When you add a feature, fix an engine, or improve the pipeline, you do NOT have to
  consider already-published books, and you must NOT rewrite their files.** No retrofit,
  no "while I'm here" sweep, no re-plan. A published book's `books/<slug>/config.*.json`
  is the record of what actually shipped; changing it only creates a difference between
  the config and the video people are watching on YouTube.
- **This frees you:** a change does not need to be backward-compatible with every old
  config's *content*. Engine code must still render an old config without crashing (that
  is a code contract), but you owe nothing to how those books look.
- Which books are frozen: everything in [`PUBLISHED_BOOKS.md`](PUBLISHED_BOOKS.md).
  `scripts/apply-briefs.js` enforces this (skips them unless `--force`). **Keep that file
  up to date when you publish** — it is the guard's source of truth.
- A book that is planned but NOT yet published is fair game: re-plan it, apply every new
  system, and say so in `AGENT_LOG.md` when it is ready to render.

## ⚠️ Multiple agents work on this repo at once — coordinate

- **Read [`AGENT_LOG.md`](AGENT_LOG.md) at the start of any systemic task** (pipeline,
  engines, render infra, workflows, shared config). Check the **Active WIP** table so you
  don't collide with another agent editing the same files.
- **Append an `AGENT_LOG.md` Changelog entry after any systemic change**, and add/clear
  your row in Active WIP. Per-book content edits under `books/<slug>/` don't need an entry.
- `god-mode` is the **shared working branch** — several agents commit there. Prefer small,
  scoped commits (explicit paths, not `git add -A`). Never force-push a shared history
  rewrite without checking `AGENT_LOG.md` and coordinating (other agents have unpushed work).

## 🔐 Never commit credentials

- `render-accounts.json` holds live GitHub PATs for the render-worker pool. It is
  gitignored — **keep it that way**; a `git add .` that commits it leaks every token to
  the worker repos on the next `render.js --method=github` force-push.
- Do not print tokens back to the user or into logs.

## 🎬 Render assets stay out of git

- `*.mastered.m4a`, `out/`, `out_*_chunks/`, logs are gitignored. A GitHub-Actions render
  needs only the raw `public/audio/<slug>.mp3` (or `.m4a`) + `books/<slug>/{config,book}.json`; the
  runner re-masters audio itself. See [`AGENT_LOG.md`](AGENT_LOG.md) and
  [`github-actions-render`](.github/workflows/render-video.yml).

## 🛑 NEVER RUN CLEANUP WITHOUT EXPLICIT OPERATOR COMMAND (STRICT INVARIANT)

- **Do NOT run cleanup automatically or proactively.** Under NO circumstances may an agent run `render-github-cleanup.js`, `purge-render-branches.js`, or `render-purge.js` on its own initiative.
- **Cleanup is STRICTLY GATED on the operator's explicit prompt.** Only run cleanup when the operator explicitly gives a direct instruction such as "temizlik yap", "temizle", or "run cleanup".
- **Why:** The operator needs `public/captions/<slug>.clean.vtt`, `public/audio/<slug>.{mp3,m4a}`, and video assets to upload to YouTube. Proactive cleanup deletes the exact files the operator is actively uploading!
- When render and assembly finish, report that the files are ready for upload and STOP. Do NOT touch cleanup.

## 🎛️ Step 0 decides the engine — and the audio inherits it

- The engine (Vox / Antidote) is chosen when the NotebookLM prompt is written (`make-prompt.js`),
  BEFORE any audio or VTT exists, and the prompt is written FOR that engine. Switching later = a new
  prompt, a new recording, a new VTT. So decide from the BOOK, not the genre label: pass
  `--profile='{"kind","world","era","realPeople","format","violence","mustSee"}'` (see
  `scripts/lib/engine-fit.js` → analyzeBookProfile) or an explicit `--engine --engine-why`.
  make-prompt REFUSES without a profile (or --engine + --engine-why). Every agent fills the profile the
  same way: skill **`notebooklm-prompt`** (`.claude/skills/notebooklm-prompt/SKILL.md`) + the rubric and
  reference books in `data/engine-profile-examples.json` (regression-tested in `scripts/test-engine-fit.js`).
- After the audio arrives, `storyboard.js prep` only CONFIRMS it against the narration.
- **The engine is the agent's decision — never ask the operator to choose it.** profile → rubric → (fix a
  wrong field | a recorded `--engine-why` override) → final; tell the operator which and why. Step 0 is
  done only when `node scripts/make-prompt.js --check --slug=<slug>` prints STEP 0 READY (a scaffold is not done).
- The narrative firewall (`validate-narrative-visual-firewall.js`) is **Antidote-only**; on a Vox book it
  prints NOT_APPLICABLE. Never run it by hand to "produce the quality report" — render.js's preflight runs it.
  Whether quality debt / the production render is already decided: `node scripts/render-decision.js --slug=<slug>`.

## 🖼️ Vox images Flux refused or lost — recover them, don't re-diagnose (every agent, 2026-11-13)

- A Vox beat whose `images` is empty after make-book = Flux refused it (CONTENT_FILTERED) or the call failed;
  `gen-vox-images.py` dropped the ref and never retries an unchanged prompt. Not a plan-vox / engine bug — never edit the
  config by hand. Skill **`vox-image-recovery`** (`.claude/skills/vox-image-recovery/SKILL.md`):
  `node scripts/vox-image-recovery.js status --slug=<slug>` → re-author in `authored-K.json` → merge → `run`.
- **Operator standing decision:** routine, no approval — ≤ 2 rounds per beat, ≤ 60 Flux calls per book
  (`data/vox-image-recovery-policy.json`); past the cap the beat becomes a text beat, reported in the hand-off.

## 📈 Channel analytics — the measure of what works (every agent, 2026-11-11)

- The channel's own numbers decide what to build next; mute tests and gates are proxies. Skill **`channel-analytics`**
  (`.claude/skills/channel-analytics/SKILL.md`): `node scripts/yt-analytics.js all`, then read `channel-insights.md` in
  `%USERPROFILE%.yt-analyticsdata` (credentials + data live there, outside every checkout — never commit or paste them).
- Before a systemic change (prompt, engine, titles, thumbnails, length) name the row it should move and its value today;
  after it shipped on 5+ published films, report the same row. Read-only: it never edits a video or a published book.

## 🎞️ Film Flow 2 — the picture shows what the narration names (production for new books, 2026-11-14)

- When the narration names a company, a product, a person, a place, a year or an object, the scene shows THAT thing
  (an emblem — never a copied logo —, a dressed figure, the book's own drawing) and what happens to it lands on the
  narrator's word. Authors write `told` beats; the named things are listed once in `storyboard/entities.json`.
- Procedure and craft, every harness: `.claude/skills/antidote-visual-authoring/told.md` (runbook §2f). Tools:
  `scripts/told.js entities | check | apply | status | revert`; make-book applies it (step 1.886). Versions and how to
  change it: `docs/FILM-FLOW.md`.
- A clip shown to the operator is rendered like the film (`flow-passage.js`, manifest `gl: "default"`), full size, and
  checked with `scripts/flicker-check.js` first.

## 🎬 "Dosyalar hazır, preview hazırla" (STANDARD REQUEST)

- The operator opens ONE session per book. When they say **"dosyalar hazır" / "preview hazırla"** in that
  session, run the **`preview-hazirla`** skill (`.claude/skills/preview-hazirla/SKILL.md`) for THAT book.
- Done = `node scripts/preview-state.js status --slug=<slug>` prints READY: `preview-ready.js` recorded a PASS for the
  current config (authored storyboard, every gate, blind mute test PASS). Report to the operator in Turkish using the
  skill's report template. A new book starts only on current `origin/god-mode` code in its own worktree (enforced).
- The full video render is NOT part of this request — it is a separate, operator-approved step.
- Autonomy (what needs no approval vs real gates): preview-hazirla §3.

## 🧱 Storyboard invariants — what the first 7 books taught (STRICT, 2026-09-28)

Every agent that plans, authors, tests or changes the pipeline obeys these. Details: `STORYBOARD_RUNBOOK.md`.
1. **An authored decision is final.** `art.json` / `designs.json` (shot, set, cast, face, body, object, icon,
   Vox type, image) reaches the screen unchanged; engines may add camera motion only. plan-antidote seals
   it (`_authorship.lock`), make-book 1.8906 restores it, gate-authorship FAILs on `STAGING_OVERRIDDEN`.
   Never add an engine step that restages, re-types or decorates an authored beat.
2. **Never change a bar — or how it is computed.** Mute test: WRONG ≤ 1/30 and dead frames ≤ 5/30 block;
   image ADDS ≥ 60% is the reported target ("text-carried" below it); EXPLAINS is measured only. The numbers
   live in `data/quality-policy.json` — operator decisions only. `quality-benchmark.js` = the corpus table.
3. **The verdict is a FRESH holdout.** Re-testing the frames you fixed is teaching to the test;
   preview-ready rejects it. Fix a failure's CAUSE CLASS across all beats, not the sampled beat.
4. **Before blaming the storyboard, compare the blind "sees" line with the rendered config** — most stubborn
   failures were the engine (undressed cast, crowd duplicates, silhouettes, overlays, type overrides).
   Before blaming the ENGINE, check the current vocabulary (`storyboard.js prep` every fix round; merge
   refuses a stale vocab) — do not report a limit that was already fixed.
5. **Measured readings beat intentions:** `data/icon-readings.json` (what viewers actually read from each
   icon/face/staging) is written into every rules.md. Add a row whenever a mute test shows a misread.
6. **Draw what the book needs, then LOOK at it:** signature objects + recurring mechanisms as own icons
   (`motifs.json`), blind-named on `own-icons-sheet.js`; every cast member dressed from its look
   (`variant`, distinct at a glance). Faces: neutral happy sad surprised worried angry smirk blank afraid.
7. **Blind agents are blind and checked:** fresh agents, sonnet, one image at a time; mute-test judge
   refuses descriptions filed under the wrong image. `readcheck.js` reads every beat as text before render.
8. `minorHarm` books are Antidote only and never stage harm. Temp scripts go to the scratchpad, never `scripts/`.

## 🏷️ YouTube titles — search + BOOK-SPECIFIC counter-narrative (STRICT, 2026-10-22)

- Counter-narrative packaging ("the ending everyone gets wrong", "why smart people get it wrong") leads
  the channel's views and home-feed discovery, so **every new book's 5 titles must carry it — next to the
  search entity**: book title (first ~60 chars, every title) + author (≥ 2) + Summary / Explained / Review /
  Analysis / Ending Explained (≥ 3, and in `titles[0]`) + **≥ 2 counter-narrative angles that name THIS
  book's misread thing** (a character, object, event or claim from the narration) + ≥ 1 title stacking all.
- **Never a template.** "The Ending Everyone Gets Wrong" already shipped on 10 books, "Why Smart People Get
  It So Wrong" on 7 — that is spam/repetitive content (YPP risk). Angles come from
  `youtube-meta.titleAngles` = `[{myth, book, quote}]` × ≥ 2 (quote = ≥ 5 words verbatim from the narration);
  no 3-word angle run may repeat another book's titles.
- **No fake counter-narrative.** When the book has no honest misreading to overturn, an angle may be a
  source-grounded surprising idea: `{kind: "insight", book, quote}` (no myth). Five titles = five angles: at most
  2 may be only book + author + a modifier (`MODIFIER_SWAP`). Placeholders (TODO / TBD / template slots / lint
  instructions) are a hard fail anywhere in the pack.
- Gate: **`node scripts/lint-titles.js --slug=<slug> --pack` must print YouTube READY before upload** (2026-10-28) —
  titles + description + chapters (in the description, not ASR fragments) + tags (genre-true, ≤ 500) + thumbnail
  hook (visible: `thumbnail-check.json` from render-thumbnails) + youtube.md = the refined meta (after hand-refining
  the JSON: `plan-meta.js <config> --md-only` / `plan-antidote-meta.js --slug=<slug> --md-only`) + an upload-valid
  `clean.vtt` (`check-clean-vtt.js`). `package-youtube.js` refuses a NOT READY pack. Metadata never blocks a render.
  Rules: `scripts/lib/title-lint.js` (`TITLE_RULES`, `lintPack`); details SKILL.md §9.6b. Published books are frozen
  (`--all` is a report only).
- **Pack sameness + the human + the disclosure (2026-11-23, after the YPP "inauthentic content" rejection):** the description
  is compared with every other pack (no copied line, no shared 8-word run — the old "🔔 Subscribe for more book breakdowns."
  and the scaffold summary are gone), tags/hashtags carry at most 2 / 1 channel staples (the rest name THIS book),
  the operator's producer's note opens the description (`NO_PRODUCER_NOTE` / `PRODUCER_NOTE_NOT_IN_DESCRIPTION` — mandatory on every upload, never waivable even with `--allow-unready`; operator policy 2026-12-21), and `youtube-meta.alteredContent: true`
  + the "Altered content → Yes" checklist line record the AI disclosure. Numbers: `data/quality-policy.json → packSameness`.
- **Upload pace is policy, not habit (operator, 2026-11-23):** ≤ 1 upload per day, ≤ 7 per week (`quality-policy.json →
  uploadPace`). `package-youtube.js` refuses a second bundle on a full day (`--operator-approved="<reason>"` overrides,
  printed); after every upload `node scripts/upload-pace.js --record --slug=<slug>`; `--report` shows the rhythm a reviewer sees.

## 🖼️ Thumbnails — the grammar system is the ONLY way (STRICT, 2026-09-24)

- **Never ship one template.** Identical thumbnails across the channel read as mass-produced
  (YPP risk) and cannibalise each other in the feed. Every new book goes through:
  1. `node scripts/thumbnail-grammar.js --slug=<slug> --write` — deterministic, no LLM: picks the
     layout × text side × type × photo grade × palette accent farthest from the last 8 channel
     thumbnails, plus Test & Compare variants B/C → `youtube-meta.json → thumbnail.grammar / .variants`.
  2. `node scripts/render-thumbnails.js --slug=<slug>` — `out/thumbnail-<slug>{,-b,-c}.png` from one
     slim bundle + the Test & Compare block in `books/<slug>/youtube.md`.
  **In the cloud (2026-11-06):** a production cloud render makes A/B/C itself — the `thumbnails` job of
  `render-video.yml` runs this same script once per film, after the verified assembly (never per segment), and
  finalization installs them sha256-checked (`lib/cloud-thumbs.js`). Film already done, or hook/grammar changed →
  THUMBNAIL-ONLY: `node scripts/render-thumbnails.js --slug=<slug> --cloud [--book-root=<book worktree>]` (no film
  rendered / joined / published; a thumbnail problem never re-renders or un-verifies the film).
  `make-book.js` runs both (steps 5.4 and 8). Upload A/B/C in YouTube Studio → Thumbnail → Test & compare.
- **Antidote = a frame of its own film** (`scene-still`, no Flux). Vox = Flux hero graded by the grammar.
  Colours come from the book palette — never re-introduce a fixed channel-wide yellow/white look.
- Don't hand-set `thumbnail.layout` / `grammar` unless the operator asks; if you change `thumbnail.hook`,
  re-run `render-thumbnails.js`. `npx remotion still Thumb-<slug>` is only the fallback for A.
- Guard: `node scripts/test-thumbnail-grammar.js` must pass after any thumbnail/engine change.
  Details: [`SKILL.md`](SKILL.md) → "Thumbnail grammar", `AGENT_LOG.md` 2026-09-24.

## 🖥️ Machine load — NOTHING that loads the PC runs locally; all of it on GitHub Actions (STANDING RULE, operator 2026-11-04 / 2026-11-05)

- The operator works on this PC while agents run: "makineyi kasacak işlemlerden kaçınalım" (11-04) and, as a standing rule
  for every session, "bilgisayarı yoracak, kasacak hiç bir işlemi localde yapma geliştirme yaparken, hepsini buluta al"
  (11-05). Local = editing code / files, git, single unit tests that finish in seconds (`node scripts/test-<x>.js`), a
  quick look (≤ 12 stills, one render process). Everything heavier runs in the cloud:
- **Full regression suite:** push the commit to `ci/regression/<name>` (`.github/workflows/regression.yml`, ~1 min) — never
  `ci-run-tests.js` locally. **Type checking** (`tsc --noEmit`, > 5 min here): cloud only. **Batch ffmpeg, bundling,
  parallel Chrome:** cloud only.
- **Stills** (A/B strips, experiment renders, contact sheets): `node scripts/stills-cloud.js push --manifest=<stills/1
  manifest> --tag=<name>`, then `fetch --tag=<name> --out=<dir>` (push ~30 s, done only at `✓ pushed … — run <id>`;
  `✗ … NOT on origin` = push again, never fetch; run fetch in the background, it waits up to 90 min) — parallel runners, sha256-checked results
  (`.github/workflows/render-stills.yml`, engine `scripts/render-stills.js`). `scripts/lib/local-load-guard.js` refuses
  more than 12 local stills (exit 2) and a second local still render at the same time; an exception only with
  `--operator-local="<the operator's own words>"`. The same manifest also renders **dense-frame grids** (`grid`) and
  **silent clips** (`clip`, h264) for human video studies. **Films:** the GitHub pool only (below). **Paid blind A/B:**
  `visual-ab-cloud.js`.
- Never start several local Remotion / Chrome processes in parallel, and stop your own orphans when you stop a run.

## 🎯 Single-relation cause → visible effect — operator-approved selective rollout (2026-11-06)

- Level 2 is INCONCLUSIVE (cycle 16) and stays so. The operator approved a SELECTIVE, reversible rollout for eligible
  books (`data/single-relation-rollout.json`): Antidote, unpublished, no production render, pin containing 8cd04fc0 (the rollout in make-book / preview-state).
  There: scan / author / validate / per-beat A/B, then `single-relation-rollout.js select` + `apply --write` — B
  wherever its own A/B shows it better, the narration review finds no contradiction and the result is timed to the
  narrator's words (cycle 18: Relational Motion 2.0 on by default, no scene cap, no per-book approval); every contract
  valid; gates unchanged after (runbook §2d). Do not ask "Single-Relation açılsın mı?". "None" only after authoring
  every candidate. Never a published / rendered / old-pin book.
- **C19 (2026-11-07, same approval, default on):** the narrated action and its result across shots inside a beat
  (`scene.shots`) or over consecutive beats - `c19.js scan / validate / preview`, the same A/B + narration veto, `select`,
  `c19.js apply --write`; one contract = one unit (validated, applied, reverted together); a result is never carried
  across a set change. Readcheck covers the storyboard, the C19 A/B covers the rendered frames (runbook §2e).
- Engine after the audio (cycle 18): preview-state locks the engine the audio was recorded for (`engine-lock.json`);
  a later switch stops for the operator (make-prompt refuses it without `--operator-approved` + a new recording).
- Any other book: report only (runbook §2c). Never tell blind agents about it.

## Where the real docs are

- **[`STORYBOARD_RUNBOOK.md`](STORYBOARD_RUNBOOK.md)** — how a NEW book reaches a clean preview: authored storyboard
  (`scripts/storyboard.js`), every gate, blind mute test (`scripts/mute-test.js`), `scripts/preview-ready.js`.
  Producing agents follow it; engine problems go to AGENT_LOG as `for-review`, not into engine code.
- **[`SKILL.md`](SKILL.md)** — the single source of truth for the book-summary video system
  (Vox + Antidote engines, pipeline, GPU-less render constraints, YPP). Read before
  generating a video or refactoring.
- **[`.agents/skills/remotion/SKILL.md`](.agents/skills/remotion/SKILL.md)** — component/API catalog.
- **`SYSTEM_ARCHITECTURE.md`** — system overview. **`LOCAL_RENDER_RULES.md`** — render safety.

## 🌐 Git topology — ONE source of truth (STRICT, operator-confirmed 2026-09-22)

- **Code lives only on the operator's main account**: `origin` = `github.com/sates52/Remotion-test`,
  shared branch **`god-mode`**. Every code commit goes out as an explicit
  `git push origin god-mode` — **never a bare `git push`** (`god-mode`'s upstream still points
  at `render-worker-1`, which is NOT a code remote).
- **`render-worker-1…N` (currently 10, the count will grow) are render-pool accounts only** —
  separate GitHub accounts, each with its own `Remotion-render` fork, used solely to dispatch
  per-render bundles (pool section below). Their `god-mode` branches are stale **by design and
  harmless** — never merge from them, never push shared code to them.
- One sanctioned exception: 2026-09-22, by operator order, `render-worker-1/god-mode` was
  force-synced to the current line (old line preserved as `god-mode-backup-20260914`).
  Anything similar needs explicit operator approval first.
- Full entry + history: `AGENT_LOG.md` → 2026-09-22 changelog.

## The multi-worker GitHub render pool (quick map)

- **Production render contract (every harness, enforced in code since 2026-11-02):** `docs/AGENT-OPERATING-CONTRACT.md` §7b —
  `--method=github` is required (no default), a book worktree's own old `render.js` is never run (launcher + `--book-root`),
  no local fallback, heavy local renders only with `--operator-local-production="<operator's words>"`, credentials only
  from the main checkout (copies refused), "started" only with real run ids.

- `node scripts/render.js --slug=<slug> --method=github` → round-robins workers from
  `render-accounts.json` and dispatches `render-video.yml` on each.
- **A render pushes an ISOLATED PER-BOOK BUNDLE, never the shared branch.**
  `scripts/lib/render-bundle.js` builds a **parentless commit from the working tree**
  holding only that book + engine code, and pushes it to a per-render ref. So:
  - **You do NOT need to commit to `god-mode` to render** — assets on disk are enough.
  - No history and no other book travels with it, so one agent's commits (or a secret
    anywhere in history) can never block another agent's render.
  - Preview a bundle: `node scripts/lib/render-bundle.js --slug=<slug> --dry`.
  - Don't go back to pushing a shared branch (`--legacy-push` exists only as a fallback);
    see the 2026-09-04 entry in [`AGENT_LOG.md`](AGENT_LOG.md) for what it broke.
- **Rendering is unattended.** The `--wait` loop (on by default) heals a segment whose
  workflow never started — it re-pushes the ref and re-dispatches — then joins + verifies the
  segments ON A RUNNER (cloud assembly) and downloads only the verified film, then runs the
  post-render check. Don't babysit it.
- **Final render / assembly / delivery: skill `render-deliver`** (`.claude/skills/render-deliver/SKILL.md`, every
  harness). Cloud assembly only — never download segments or ffmpeg-concat locally; the local join
  (`render-github-assemble.js`) refuses without the operator's `--operator-approved="<reason>"`. Interrupted or
  picked-up render → `node scripts/render-status.js --slug=<slug>` and run only the command it prints.
- **One production GO → one command (cycle 9, 2026-11-03):** after the operator's GO is recorded for the render input,
  `node scripts/render-deliver.js --slug=<slug> [--book-root=<book worktree>]` runs dispatch → segment recovery →
  cloud assembly → verified download → final media check (A/V sync; loudness report-only) without asking again. It never
  uploads, publishes, cleans up or records a debt/authorization. Exit 0 done · 1 failed · 4 blocked · 6 rerun it.
- Manual rescue, if you ever need it:
  `node scripts/render-github-redispatch.js --slug=<slug>` (pushes missing refs too).
- **End to end in one command** once `public/audio/<slug>.mp3` (or `.m4a`) + `public/captions/<slug>.vtt`
  are on disk: `node scripts/make-book.js --slug=<slug> --title="..." --author="..." --genre=<g> --render`
- `node scripts/render-github-download.js --slug=<slug>` → pull + ffprobe-verify a SINGLE-job mp4 (a split render: cloud assembly).
- `node scripts/render-github-cleanup.js --slug=<slug>` → after you approve the download,
  delete that repo's artifacts + run logs to free Actions storage for the next render.
  **It also deletes this book's upload captions + audio — so it is a POST-UPLOAD step,
  not a post-assemble one** (see the 2026-09-29 bug note in `AGENT_LOG.md`).
- `node scripts/purge-render-branches.js --slug=<slug>` → delete the per-render
  `render/<slug>-segN` bundle refs off every worker that ran it. **Also POST-UPLOAD**:
  those refs are the only copy of the render's bundle, so deleting them before the film
  is assembled means re-rendering that segment from scratch. The script refuses unless
  `out/<slug>.mp4` exists or the slug is in `PUBLISHED_BOOKS.md` (`--force` overrides).
  It only ever touches `render/` refs — the workers' stale `god-mode` is left alone.
  Note: `gh api -X DELETE .../branches/<ref>` returns 404 on these repos; the script
  uses `git push <remote> --delete`, which is the only method measured to work.

### Post-upload order (NEVER RUN AUTOMATICALLY — run ONLY when operator explicitly commands after YouTube upload)
```bash
node scripts/render-github-cleanup.js --slug=<slug>   # Actions artifacts + runs
node scripts/purge-render-branches.js --slug=<slug>   # the render/ bundle refs
node scripts/render-purge.js --slug=<slug>            # local mp4, thumbnails, scratch
# then record the book in PUBLISHED_BOOKS.md + append an AGENT_LOG changelog entry
```
Each step destroys something you would still want before the upload, which is why all
three are gated on the upload rather than on the render finishing.

**Operator-confirmed cleanup (standing rule, 2026-10-13):** when the operator says the video is
uploaded/live AND orders cleanup, run the full post-upload order above without asking again.
That includes deleting the rendered film (`out/<slug>.mp4` and any `out/<slug>.preview.mp4`) — the
operator's order is the approval; do not ask "should I delete the film?". Use `--force` on
`purge-render-branches.js` / `render-purge.js` when the guard refuses because the book is not yet in
`PUBLISHED_BOOKS.md` and the operator has confirmed the upload. Then record the book in
`PUBLISHED_BOOKS.md` and append an `AGENT_LOG.md` entry, and commit + push the change to
`origin god-mode` (explicit paths, never a bare `git push`).
