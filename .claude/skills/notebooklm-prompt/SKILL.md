---
name: notebooklm-prompt
description: >
  Step 0 for a new book: decide the engine (Vox / Antidote) from a book profile and write the
  bespoke NotebookLM Audio Overview prompt for it. Use when the operator gives a new book
  (title + author) or says "prompt hazırla", "notebooklm promptu", "yeni kitap", "Step 0".
  The engine chosen here is binding: the audio is recorded from a prompt written FOR it.
---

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
A book already started elsewhere is refused, never migrated silently: its owner decides (keep it, or
`--adopt="<owner's reason>"` for a new pinned copy; the original stays untouched). Current tools for a book started in
the main checkout (render status, cloud assembly): `... | node - --launcher`, then run them in `../wt-production-base`
with `--book-root=<that checkout>`. Never fast-forward, reset, pull, stash or clean the shared main checkout.


# Step 0 — engine + NotebookLM prompt

There is **no audio and no VTT yet**. The prompt you write is shaped by the engine (Vox: beats on
real, nameable figures, places and documentary/period scenes; Antidote: everyman states, ideas, a
staged cast, invented worlds), and the operator records the audio from it. Switching engine later
means a new prompt, a new recording and a new VTT — so decide carefully, the same way every time.
Talk to the operator in **Turkish**; the prompt itself is **English (US)**.

**The flow, end to end, with no operator question** (the one round trip is the source brief, §0 — a paste, not a
decision): title → source brief → profile → engine decided and recorded
(steps 1-2) → the finished, book-specific English prompt (step 3) → `make-prompt.js --check` READY →
hand-off (step 4). **The engine is your decision: never ask the operator to choose the engine** — tell
them which one and why. A scaffold is not Step 0 done.

## 0. Ask the book — the source brief (the operator never hands over the PDF)

> **STOP RULE (2026-12-16, radical-compassion).** The brief is the FIRST thing you do for a new book and the prompt is NEVER written before its answer is saved: run `--brief`, give the operator the block, **end your turn and wait**. Writing a "draft" prompt from memory in the same turn is the failure this rule exists for (a generic RAIN summary, parts guessed from the book's famous idea). `make-prompt.js` refuses to scaffold and `--check` is NOT READY without `books/<slug>/source-brief.md`; only the operator's own words waive it (`--skip-brief="<his words>"`, recorded in book.json).
The book is uploaded to NotebookLM and stays there: **never ask the operator for the PDF or the book's text.**
What you need from it you ask THERE, in one round trip:
```bash
node scripts/make-prompt.js --brief --title="<title>" --author="<author>" [--slug=<slug>]
```
It writes `books/<slug>/notebooklm-brief.md`: one question block (facts and page count, structure, opening and
ending, people and their looks, 12 scenes to see, numbers, objects, the misreading, the hardest moments, three short
lines). Give the operator that block (Turkish hand-off: "bunu NotebookLM'in sohbet kutusuna yapıştır, cevabı bana
getir"). When the answer comes back, save it verbatim as `books/<slug>/source-brief.md` and use it for the profile
(§1), `--pages`, the beats, their pictures and the opening (§3); later the story bible and cast looks read it too.
If the operator says to skip it ("brief'siz devam"), run make-prompt with `--skip-brief="<his words>"` and go on from what you know — `--check` then says the prompt
rests on memory. A missing fact later (a scene, a look, a number) is asked the same way: write the question, the
operator pastes it into NotebookLM, the answer is appended to `source-brief.md`.

## 1. Fill the book profile — from the source brief, or from what you know about the book
Read `data/engine-profile-examples.json`: the **rubric** defines every field and the **examples**
are the reference books to compare against (We Were Liars, The Frozen River, All the Light We
Cannot See, Just Mercy, Stolen Focus, Southern Book Club…, Lolita, Unhinged). Pick field values by
asking "which reference book is this closest to, and where does it differ?"

```json
{ "kind": "fiction|nonfiction",
  "world": "real-historical|period|contemporary|speculative|ideas",
  "era": 1944,
  "realPeople": false,
  "format": "story|argument|mixed",
  "violence": "none|some|central",
  "minorHarm": false,
  "mustSee": ["3-5 concrete things the viewer must see"],
  "periodLook": "essential|backdrop|none",        // required for a past world (period / real-historical / set before 1976)
  "ideaDensity": "events|balanced|ideas",         // required with periodLook
  "violenceOf": "people|animals|both",            // optional, default people
  "animalHarm": {"role": "main-conflict|subplot|backdrop", "mustShow": true, "weight": "high|low"} }  // when violenceOf has animals
```
Judgement calls that flip the result — apply the rubric literally:
- `realPeople: true` only when real people/events ARE the subject. A novel with a real backdrop →
  `false` + `world: "period"`.
- `violence: "central"` only when the climax or most of `mustSee` is death/gore/violence.
- `minorHarm: true` when harm/abuse of a child is central → Antidote by policy, symbolic only.
- `era` is the year of the book's world. A **speculative** world (fantasy / sci-fi) gets no period weight
  from it: a fantasy whose frame story is set in 1900 is `world: "speculative"`, not period.
- **The year never decides "period" alone (operator, 2026-10-29).** `periodLook` says how much the past world must
  be SEEN: `essential` = 2+ of `mustSee` are period places, dress, vehicles, technology or public events (segregated
  Jackson 1962, Paris 1944); `backdrop` = exactly 1; `none` = the story could be told today. `ideaDensity`: half or
  more of `mustSee` are physical events / places = `events`; inner states or ideas = `ideas` (an interior book
  needs period photoreal less: half weight). A 1953 interior novel (backdrop + ideas) is not Vox for its year.
- **Harm to animals is not "central" by itself (operator, 2026-10-29).** Set `violenceOf: "animals"` and
  `animalHarm`: it counts as central only when it is the main conflict AND must be shown AND carries heavy narration
  weight (a hunting memoir whose kills are the book); a dog's death that ends a boyhood story is `some`.
  Harm to people is unchanged; `both` keeps the people rule.
If you cannot fill a field honestly (a book you do not know), look the book up (summary, reviews) and
fill it from what the book shows — never guess, and never hand the field or the engine to the operator.

## 2. Run make-prompt with the profile
```bash
node scripts/make-prompt.js --title="<title>" --author="<author>" --genre=<genre> --profile='<json>'
```
It refuses to run without a profile (or an explicit `--engine=… --engine-why="…"`). It records
`engine`, `engineRationale`, `engineDecidedBy`, `engineProfile` and what the rubric said
(`engineRubric`) in `books/<slug>/book.json`.
**If the pick contradicts your reading of the book, decide it yourself — in this order:**
1. Re-check every profile field against the rubric and the reference books; a wrong field is FIXED
   and make-prompt re-run (that is re-evaluation, not an override).
2. If the fields are right and the rubric still misses a capability argument, decide against it:
   re-run with `--engine=<vox|antidote> --engine-why="<which mustSee items this engine can show and the
   other cannot>"` (≥ 40 chars). make-prompt records it as `engineOverride {from, to, why}` next to the
   rubric's pick — visible and explainable later. An override without an argument is refused.
Then the engine is final. Tell the operator in one line (a statement, not a question):
**"Motor: <VOX|ANTIDOTE> — <gerekçe>; risk: <varsa>"** (+ "rubrik <X> dedi, şu yüzden <Y>" when you overrode).

## 3. Author the prompt (Claude-first)
Rewrite the block in `books/<slug>/prompt.notebooklm.md` exactly as make-prompt instructs:
non-obvious lens + one arguable thesis, then the numbered PARTS of this book in the form make-prompt
printed (exhibits / rounds / stations / portraits …), each with the book's own scene, evidence or
number, the honest criticism and the ending this form asks for; keep THE FORM, HOW EACH … IS
DEVELOPED, SPEECH and LENGTH blocks (28-40 min band, floor 25, no padding); English only; at most 5000 characters
(the fixed blocks alone are ~3.6-4.1k; `--check` warns above 5000 and REFUSES above 5400, because NotebookLM's box cuts a
longer block). make-prompt prints what is left per part (KARAKTER BÜTÇESİ): one tight sentence each. Keep the block
order: FIRST MINUTE, AUDIO DIRECTION and PICTURE FIRST stand above THE FORM so a cut can never take them.

**The body is this book's own NARRATIVE FORM (2026-11-18, YPP "generic or repetitive content").** Until then every
book was told on one spine (cold open → thesis → setup → 8 beats → counterpoint → payoff) with one recipe per beat,
and it was heard: 46 prompts shared a median 40 % of their words, every film answered itself with "Right" / "Exactly"
/ "Absolutely", 28 of 32 printed "INSIGHT n / N". `scripts/lib/narrative-form.js` now holds the forms — case file,
trial, journey, duel, practice run, gallery of portraits, one question, anatomy — each with its own roles for the two
hosts, its own five steps for a part, its own ending and its own on-screen part label.
- **YOU choose the form from the book**: `--form=<key> --form-why="<what in THIS book makes it that>"` (≥ 30 chars;
  make-prompt prints the forms that fit the book's kind with what each is for). A crime nobody can explain is a
  case file; a claim a reader could reject is a trial; a life is a journey. Without `--form` make-prompt takes the
  fitting form farthest from the last 8 books — a fallback, not a decision. Never the form of the previous book.
- Under "THE <PART>S OF THIS BOOK" write the numbered parts; name the two hosts' roles in THIS book's terms (who
  prosecutes what, whose side each takes); write the ending as this form asks (a verdict, a standoff, a last image —
  not always a question to the listener).
- The hosts are asked to SAY each part's number ("Exhibit three: …"): the film's corner label follows what they
  say (`partBadges`), so do not renumber or rename the parts in the prompt.
- **Yapımcının notu (the producer's note) — every book.** It is NOT in the audio prompt: the hosts never discuss it.
  With the paste block, give the operator a second, short block: `node scripts/producer-note.js --slug=<slug>
  --question` prints two (and writes books/<slug>/prompt.producer-note.md): **A) the research one** for NotebookLM's
  Deep Research - how readers and critics received the book (praise, complaints, the common misreading), then three
  opinions that take a position on it - and **B) the quick one** for the notebook's CHAT box (text, not the Audio
  Overview). Give him both; he uses one, gets three candidate opinions, and sends you the one he chose,
  changed, or his own sentence - in Turkish. Then: `node scripts/producer-note.js --slug=<slug> --tr="<his Turkish
  words, verbatim>" --note="<its English, first person, ≤ 180 characters>"`. Never write the note yourself and never
  record one without his words (the tool refuses). Mandatory on every upload (operator policy 2026-12-21): `package-youtube.js` refuses `NO_PRODUCER_NOTE` even with `--allow-unready`, so never skip it. Record it BEFORE make-book: it
  becomes a card in the film's first half-minute ("PRODUCER'S NOTE") and the first line of the description - keep that
  line when you hand-refine the YouTube pack. It does not need a new recording.

**The voices are this book's own too (2026-12-31, `scripts/lib/audio-grammar.js`).** make-prompt picks one narrator or two
hosts, the voice and tone, the pace and the music, farthest from the last 8 books, records it in book.json (`audio`) and
writes `AUDIO DIRECTION` — keep that block as it is. `solo` exists only on case / journey / question / anatomy and never
with the `confession` opening. On a solo book write everything for ONE narrator (name the narrator's role instead of the
two hosts' roles); `--check` refuses "two hosts", "one host", "the hosts" or "Host A" in its paste block. The length of a solo recording is not measured yet: read
the `narration-form-check.js` LENGTH and AUDIO CHECK lines on the first ones.
**`audio` is automatic like `skin`: NEVER override it out of personal or genre taste** (hatchet, 2027-01-02: the first book
after this shipped passed a favourite by hand and undid the rotation). `--audio=hosts/voice/pacing/music
--audio-why="<reason, ≥ 25 chars>"` is ONLY for the operator's explicit request, or for re-recording a `solo` book that
came back under the 25-minute floor (then `duo/…`). make-prompt refuses a choice that repeats the newest book's voice, a
second solo in a row or a recent combination, unless the operator said so: `--operator-approved="<his words>"`.

**Two blocks come from the channel's own analytics (2026-11-11, skill `channel-analytics`) — keep them and make them
book-specific; `--check` refuses a prompt without them:**
- **FIRST MINUTE — this book's own opening, never a stock intro (YPP: repetitive content).** Half the viewers leave
  before 0:50, so the first minute has rules; a fixed formula would make every film open the same way. make-prompt
  therefore picks the opening per book on three axes (`scripts/lib/opening-grammar.js`: how it hooks / when the book
  is named / what is promised), farthest from the last 8 books, records it in `book.json` → `opening`, and writes
  its `OPEN` / `NAME IT` / `PROMISE` lines. Rewrite each line in place with THIS book's content (keep the label, replace the generic sentence — text added below it eats the character budget): the actual scene, object,
  number or belief; the sentence that names the book; the promise in the book's own terms (never "key ideas" or
  "main themes"). If the chosen hook truly cannot be honest for this book, choose another yourself:
  `--opening=<hook>/<naming>/<promise>` (recorded as the agent's) — never the same as the previous book's.
- **PICTURE FIRST.** The narration is drawn afterwards, and a sentence with nothing to draw becomes a dead or
  text-carried scene. For each part add its picture in a few words, taken from the book itself (Antidote:
  a physical demonstration — two sizes, a threshold that flips, one thing changed, a before and after; Vox: a named
  person in a named place doing one thing). Write it into the beat line: `claim — picture: <what is seen>`.
- **Write from the source brief** (§0) when there is one: every beat's example, picture, number and the opening
  come from the answer NotebookLM gave, not from memory. Never quote more than a sentence of the book.
- **A recording over 25 minutes is long enough (operator, 2026-11-18; floor eased from 30 to 25 on 2026-11-23) — do
  not re-record or rework a prompt to get a longer one.** Under 25: record again; twice under: tell the operator.
  `narration-form-check.js` prints the verdict. The prompt still states the higher targets below — they are what kept
  the measured recording at 33 minutes, not a bar to meet.
- **The length follows the book — never shorten (operator, 2026-11-11).** Pass `--pages=<n>` (from the brief):
  up to 300 pages → 28-40 min, 10 parts; 301-500 → 32-40 min, 11 parts; over 500 → 35-40 min, 12 parts — one 28-40 minute band, floor 25, no 45-65 minute bloat (operator, 2026-12-02; measured 2026-11-18: a part runs about 3.3 minutes, so 10 parts ≈ 33 minutes). NotebookLM
  decides the real length; the floor in the prompt and the beat count are what move it.
- **Every part names ONE person and what only they do (2026-12-05, North Woods).** In a portraits / case / duel prompt, write each part line as "N. <Full Name>, <role> — <the scene only they have>" and add the rule "each part is only its person; say the name often". NotebookLM folds two people together when a line is vague ("Lillian S. — a forged letter, a blizzard" became the nurse Ana's story, and Lillian's own chapters were never told). A person of the source brief with a scene of their own and no part line gets a `--check` warning: give them a part or name them inside one. After the recording, `portrait-grounding.js` checks it (preview-hazirla stop `PORTRAIT_GROUNDING`).
- Never write "audiobook" in the prompt, titles or tags: people who search for the audiobook leave within seconds.

Shape the beats for the engine:
- **Vox** — build beats on named people, real/period places and scenes a camera could photograph.
- **Antidote** — build beats on the characters' situations and the ideas; everyman moments.
- `violence: central` or `minorHarm` — ask the speaker(s) to analyse critically, never to glamorise or
  dwell on graphic detail.

**Step 0 is done only when `node scripts/make-prompt.js --check --slug=<slug>` prints STEP 0 READY**
(book-specific thesis / opening / the numbered parts in the book's form, the form blocks intact, English, written for the engine in
book.json). NOT READY lists what is missing — fix it and re-check; never hand over a scaffold.

## 4. Hand-off
After `--check` READY, tell the operator (Turkish): the prompt file path, the engine line from step 2, and how to record it in
NotebookLM's **"Sesli Özet'i özelleştirin"** window:
- `Önerilen programlar` kısmından **`Özel`** kartını seç
- **`Dil seçin`:** `English`
- **`Uzunluk`:** açılır menüden **en yüksek süreyi** seç (**varsayılan `5 dk.` seçili kalmasın**; 25 dk tabanı geçerli)
- **`Kaynaklar`:** defterde Deep Research / dış notlar varsa yalnızca **kitabın ana kaynağını** seçili bırak
- **`Özel İstem`** kutusuna SADECE kod bloğunu yapıştır → **Hemen oluştur**

Then the next step: upload the recording to YouTube (unlisted) for the word-timed auto-caption VTT, drop `public/audio/<slug>.mp3` (download the **MP3** — a .m4a of a 50-min book can pass GitHub's 100 MB file limit and every render worker refuses it) + `public/captions/<slug>.vtt`, then say
"dosyalar hazır, preview hazırla" in this session (skill `preview-hazirla`).

## The film's look (automatic)

`make-prompt.js` also picks the book's skin (subtitle style / name-plate cut / typeface — the 🎨 GÖRÜNÜM line) and
records it in book.json. Nothing to decide: leave it unless the operator asks for another (`--skin=caption/plate/font`).
The same holds for the voices (`audio`, the 🎙 SES & TON line): automatic, never changed out of taste; `--audio=… --audio-why="…"`
only when the operator asks or a `solo` recording came back under 25 minutes (§3).

## What every prompt asks for (2026-11-20)

The form decides how the film is ARRANGED; the film itself is the whole book, told: first page to last, in the book's
order, how it ends - two thirds of every part is telling (scenes, present tense), the argument is the last third, and
only what the sources say is said. Do not weaken these lines when you fill the block. After the recording arrives,
`narration-form-check.js` prints the STORY share; report it to the operator with the length.
