# MELIES-CINEMA-ROADMAP — 3-Phase Cinematic Upgrade Plan (Antidote + Vox + Pipeline)

> **Status:** Active Roadmap (`v1`)  
> **Base Commit:** `origin/god-mode` @ `bc8c7966`  
> **Development Worktree:** `C:\Users\savas\Cursor\Remotion\wt-melies-cinema`  
> **Branch:** `dev/melies-cinema`  
> **Target Executor:** Claude Sonnet 5.5 (step-by-step with Coordinator handoff review)  
> **Reference Source:** `https://melies.co/cinematic-techniques` (13 categories, 424 techniques audited)

---

## Operating Rules for the Executing Agent (Sonnet 5.5)

1. **Work ONLY inside `C:\Users\savas\Cursor\Remotion\wt-melies-cinema`** on branch `dev/melies-cinema`.
2. **NEVER** modify, pull, reset, stash, or add untracked files in `c:\Users\savas\Cursor\Remotion\test` (it is the shared main checkout at `5180171d`, 427 commits stale).
3. **NEVER** modify `wt-antidote-v2`, any `wt-book-*` worktree, or any frozen published book listed in `PUBLISHED_BOOKS.md`.
4. **NEVER** mutate `data/quality-policy.json` blocking bars or edit mute-test scores.
5. **NEVER** push to `origin` or any `render-worker-*` remote; make **one scoped local commit** per completed step using explicit file paths (`git add <files>` — never `git add -A`), updating the **Progress Tracker** in this file as part of that step's commit.
6. **Obey all 8 Antidote/Vox Invariants:**
   - `_authorship.lock` (Invariant 1): never restage authored visual subjects, cast, props, or `continueFromPrev` beats.
   - Single-World Law: never mix flat-vector `Everyman`/`told` with `castMode: "illustrated"` or full-stage 10x devices.
   - 4-Layer Vocabulary Sync (`schema.ts` ↔ `antidote-10x-keys.js` ↔ `storyboard.js` ↔ `plan-antidote.js`).
   - Narrative-Visual Firewall (`0 BLOCK` preview, `0 BLOCK + 0 REVIEW` prod).
   - Mute-crop & safe-zone lock (`y >= 832` captions, no essential visual/label below `y = 810` or inside `2.39:1` top matte).
   - CPU-only headless Chromium (`4GB / 2-vCPU` Actions workers): zero WebGL, zero `Math.random()`, zero CSS `transition:`, zero per-frame `backdropFilter` or animated SVG `feTurbulence`/`feGaussianBlur`.
   - Night-listener audio rule: `sfx` and `musicBed` stay **OFF by default** (explicit opt-in only).
   - YPP originality: `trueSamenessV2 <= 10%`, phone legibility `>= 26px`.

### Locked V1 Design Defaults
1. **`MusicBed` `mode: "hookOnly"`:** Opt-in via `book.json` (`meta.musicBed`). Default remains OFF.
2. **Vox `CaptionRecipe` & `softFoley`:** New Vox plans adopt `BookVisualDNA`'s 6-axis `captionRecipe` by default (legacy configs without it remain byte-identical); `meta.sfx` remains opt-in (`--sfx` -> `softFoley`).
3. **Hero-Moment `RatioSwitch` (`16:9` <-> `2.39:1`):** Applied only when explicitly authored in storyboard (never auto-injected on every `heroMoment`).
4. **V1 Lean Scope:** 3-Phase / 10-Step plan (`1A`–`3C`). The 7 V2 deferrals and 18 permanent Melies rejections in Section 2 are strictly enforced.

---

## 1. Baseline Measurements (`bc8c7966`) & Target Scoreboard

### Measured Production Baselines
- **42-Book Corpus (`audit/quality-benchmark.md`):** Mean `WRONG 1.4/30`, `DEAD 3.2/30`, `ADDS 18.0/30 (60%)`.
- **Antidote Phase 6E Pilot (`foundation`, 210 scenes, 32.3m):**
  - Sealed mute: `0W / 3D / 87% ADDS / 23% EXPLAINS` (`trueSamenessV2 4–5%`).
  - `beforeAfterWipe` **5/5 (100% EXPLAINS)**; `mechanismChain` **1/1 (100%)**; `annotatedScene` (labels-only) **1/7 (14%)**; `cutoutStage` **0/10 (0% EXPLAINS, 3/10 DEAD — all 3 dead frames of the film!)**.
  - `cinema-audit.json`: **158 `DEAD_MOTION_STRETCH` (>4s)** (up to 12.2s), **71.5% wide shots** (`143/200`), **42.9% `VO_ECHO`**, **209/210 blurry modulo transitions** (only 1 hard cut), `18/34` cutouts failed 800-char Flux cap, `qa-layout-geometry` checked **0/210** scenes.
- **Vox Production (`north-woods` 274 beats / `the-remains-of-the-day` 203 beats):**
  - `north-woods`: **81.4% `imagefocus`** (22 consecutive), **0/758 (0.0%)** `flow/network/trendline/dataviz/map/chart` across 6 Vox books, **92/274 beats >4s static**, **273 uniform 16f opacity-dip cuts**, `5/30 EXPLAINS` (`the-remains-of-the-day` `2/30 EXPLAINS`).
  - Live CI failure on `bc8c7966`: `node scripts/test-p9a-vox.js` **FAILS (24/25)** because `plan-vox.js:911` drops `storyboard.onScreenText`.
  - `FullBleed` thumbnail `brightness(0.35)` caused **Variant A `browse168Check` FAIL** on both `north-woods` and `the-remains-of-the-day`.

### Target Scoreboard (Measured on Next New Antidote + Vox Book)
| Metric | Baseline (`bc8c7966`) | Target After `1A`–`3C` |
|---|---|---|
| `DEAD_MOTION_STRETCH` (>4s, non-hero) | 158 (Antidote) / 92 (Vox) | **< 15** |
| Hard-cut share | 0.5% (Antidote) / 0% (Vox) | **55–75%** |
| CPU render time (400f chunks) | Baseline | **>= 15% faster** |
| Vox `imagefocus` share | 70–81% | **< 50%** |
| Vox Diagram + Cinema beat share | 0% | **30–50%** |
| Vox Thumbnail Variant A `browse168Check` | FAIL (`FullBleed`) | **PASS** (`dynamicRange168 >= 90`, `contrastStd168 >= 24`) |
| Sealed Mute `EXPLAINS` | 2–23% | **>= 45–50%** |
| Sealed Mute `WRONG` / `DEAD` / `ADDS` | `<=1W / <=5D / 60-87%` | **`<=1W / <=3D / >=75%`** |
| `trueSamenessV2` | 4–5% (Antidote) | **<= 10% (both engines)** |

---

## 2. Melies (`424` Techniques) Mapping, Rejections & V2 Deferrals

### 6 Core Melies Laws Applied
1. **Size is a sentence:** Change shot scale only when the new scale reveals a fact the previous frame could not.
2. **Move earns its keep:** A camera move is justified only when the end frame shows a fact the start frame could not.
3. **Pair-design joins & preserve contrast baselines:** Hard cut is the crisp baseline; Smash/Dutch/Quick Cuts require an earned baseline (quiet before Smash, level beside Dutch, held pause after Quick Cuts).
4. **Composition as diagram:** Visual Weight (7 currencies), Squint-Test Figure-Ground separation, Short Siding, Headroom, Look Space.
5. **Specify physical cause, never mood labels:** Replace `"cinematic lighting"`, `"8k"`, `"atmospheric"` with `[Stand/Distance] -> [Framing] -> [Motivated Key Source/Side/Hardness] -> [Figure-Ground Split] -> [Clean/Dirty Edges]`.
6. **Wrong-cousin / tell / fix & `/harness-blind-scene`:** Automated lints for unmotivated transitions, 180° axis flips, missing baselines, buzzword prompts, and silent continuity.

### 18 Permanent Rejections (NEVER Implement)
360° Orbit / 3D Rotation / Bullet Time; FPV Drone / Bolt Cam / Pass-Through; Dolly Zoom; Fisheye / Tilt-Shift / Chromatic Aberration; Morph / Datamosh / Slit-Scan; full-frame animated Motion Blur / per-frame SVG `feTurbulence` / fluid weather sims; fake Handheld jitter / Wiggle; vehicle/body rigs (`SnorriCam`, `Car Grip`); 360° VR; thermal/IR/X-Ray; `Boomerang`/`Moonwalk`; meme/viral presets (`Dolphin Ride`, `LSD`, `Toxic`, `Weirdcore`); uncut multi-room oners; micro-portrait lighting (`Butterfly`/`Loop`/`Hair Light`); and **AI-rendered text/balloons inside Flux stills** (all text stays 100% native Remotion DOM/SVG).

### 7 V2 Deferrals (Explicitly Out of V1 Scope)
1. Antidote C19 `scene.shots[]` 10x passthrough (replaced in V1 by `ComicStrip layout: "fragments"`).
2. `flashCut` (`insertImage` 4-frame Flux asset).
3. Pixel-coordinate `graphicMatch` / `matchAnchor` (reuse existing `matchCut`).
4. `jlCut` (`visualOffsetFrames` `<Sequence>` stagger).
5. `RatioSwitch` `4:3` and `1:1` horizontal pillars (V1 ships `"16:9" | "2.39:1"` only).
6. `spotColor`, `colorShift`, `AnnotatedScene.fgCutout`, `splitDiopter` seam, hardcoded `triangular` coords.
7. `mute-test.js --pairs=5` cloud pair renders (V1 ships zero-cost `qa-melies-craft.js` Area 8 first).

---

## 3. Canonical Cross-Engine Interfaces & CI Landmines (DO NOT BREAK)

1. **`Transition` Contract:**
   - Keep all 26 existing `transitionType` entries **byte-identical** (`test-antidote-phase5b-transitions.js:52-67` snapshots `OLD` types against `git show HEAD`).
   - Represent Axial and Smash cuts as **`{ type: "cut", frames: 0, cutKind?: "axial" | "smash" }`** — NEVER add new enum values (`continuity.ts:196` `sceneTransIn` only returns `0` for `type === "cut"`, and `authorship.js:299` hard-fails `STAGING_OVERRIDDEN` if `continue` beats have `tr.type !== "cut" || tr.frames !== 0`).
   - **NEVER** store `exitTransition` in JSON. Both `antidote/index.tsx` and `vox/index.tsx` derive it dynamically from `next.transition`. In `antidote/index.tsx:93`, append `|| nextTransition?.cutKind === "smash"` **after** `"matchCut"` so `test-antidote-phase5b-transitions.js:149` exact regex stays green.
2. **`MusicBed` Contract:**
   - Type: `BedId | { bed: BedId; gain?: number; mode?: "full" | "hookOnly"; hookEndSec?: number; fadeOutSec?: number }`.
   - `hookOnly` defaults: `hookEndSec = 75`, `fadeOutSec = 6`, ramping linearly to `0` **at** `hookEndSec` (`69s -> 75s`). Keep 4-arg `bedVolume(frame, total, caps, gain)` byte-identical (`test-antidote-phase5c-sound.js:40-52`).
3. **`RatioSwitch` Contract:**
   - **LANDMINE:** `test-antidote-phase5a-dna.js:119` asserts `FrameAndSurface.tsx` NEVER contains `useCurrentFrame` or `Math.random`. Mount `<RatioSwitch>` in `antidote/index.tsx` and `vox/index.tsx` (from `src/engines/shared/RatioSwitch.tsx`), leaving `FrameAndSurface.tsx` 100% hook-free.
   - V1 values: `"16:9" | "2.39:1"` (or `{ to: "16:9" | "2.39:1", at?, cue?, dur? }`) ONLY when `artDirection.frame === "fullBleed16x9"`. Map `"2.39:1"` to `frameTopInset("anamorphic239")` (`156px`) in `layoutGrammar.tsx`.
4. **Camera & Stillness Contract:**
   - Top-level **`staticHold?: boolean`** ONLY (no `camera.staticHold`). `heroMoment === true || staticHold === true` locks Ken Burns drift to `1.0` and exempts from `DEAD_MOTION_STRETCH`.
   - Unified **`camera.focalPushes?: Array<{ at: number; cue?: string; dur?: number; zoom: number; panX?: number; panY?: number; ease?: "measured" | "crash" | "axial" }>`** evaluated by `src/engines/shared/camera.ts:evalFocalPushes()`.
5. **Cross-Engine `BookVisualDNA` Contract:**
   - `planDna()` becomes engine-aware (`book.engine === "vox"` keeps `frame: "fullBleed16x9"`), adds `cinematography: { editingStyle, cameraTempo, colorContract }`, exports `voxArtFromDna(dna)` (`bg -> paper`), and shares 5 optional meta fields: `captionRecipe`, `fonts`, `cinematography`, `musicBed`, `sfxPack`.
   - Stop mutating tracked `data/visual-dna-registry.json` during book prep (`readRegistryWithWorktrees()` already scans `wt-book-*/books/*/book.json`).
6. **Additional CI Landmines:**
   - `compile-10x-cues.js:141` loops ONLY `DEVICE_10X_KEYS` — must add a dedicated top-level loop for scene-level cinema objects (`epiphany`, `ratioSwitch`) + `scene.camera.focalPushes`.
   - `scene-event-timing.js:33` walks ONLY `ALL_10X_KEYS` — must also walk `CINEMA_OBJECT_KEYS` + `camera.focalPushes`.
   - `qa-motion-pacing.js:50` skips `"camera"` — must read `camera.focalPushes` (`|Δzoom| >= 0.04 || |Δpan| >= 4`) and exempt `heroMoment || staticHold`.
   - `test-cinema-scene-fields.js:43` pins exact tail `...ALL_10X_KEYS, ...CINEMA_SCENE_KEYS, "told", "place"]` in `storyboard.js` — place `...CINEMA_OBJECT_KEYS` *before* `...ALL_10X_KEYS`.
   - `test-vox-cinema.js:46` pins `/at most 1 beat in 4/` — update when raising Vox cinema budget to `25–45%`.
   - `test-thumbnail-grammar.js:75` bans `CTR_YELLOW` in `vox/thumbnail.tsx`.

---

## 4. Progress Tracker

| Step | Phase | Scope | Status | Commit SHA | Verified Tests |
|---|---|---|---|---|---|
| **1A** | Phase 1 | Vox P0 Bugfixes & CPU Hot-Path Removal | `[x]` | `97426733` | test-p9a-vox 25/25, test-vox-own-frame 5/5, test-vox-p0-bugs 10/10; tsc --noEmit: 55 errors, all pre-existing, 0 in touched files |
| **1B** | Phase 1 | Antidote P0 Bugfixes, 34-File Legibility & CPU Cleanup | `[x]` | `a234aecb` | test-antidote-bugfixes-v2 20/20, test-mobile-legibility 17/17 (38 files), test-sfx-optin 2/2, phase3-fixes 18/18, phase4-cinema 11/11, phase5b-motion 5/5, phase6b-captions 7/7; node --check plan-antidote.js + antidote-audio-director.js OK; tsc not run (per rules) |
| **1C** | Phase 1 | Pipeline, Flux Budget & Asset-Verification Reliability | `[x]` | `9cf46d55` | test-flux-cutout-budget 11/11, test-mute-cloud-assets 9/9, phase6e-explain-fill 6/6, preview-ready-checks 16 ok, gen-vox-images 23 ok, phase5a-dna 7/7, preview-state 110 ok, maintenance-upgrade 21 ok; node --check + py_compile OK; test-antidote-p0-pipeline FAILS on the baseline too (stale fixture: hero-moments gate, look-dev gate, pilot assets absent in a worktree) |
| **1D** | Phase 1 | Vox Thumbnail Overhaul (`browse168Check` + `magazine-cover`) | `[x]` | `8d63f0a6` | test-vox-thumbnails-168 11/11, test-thumbnail-grammar 15 checks OK, test-cloud-thumbs ALL PASS, phase6a-assets-thumbs 6/6; node --check OK; the rendered 168 px numbers (dynamicRange168 >= 90, contrastStd168 >= 24) still need a cloud still render of a real Vox book |
| **2A** | Phase 2 | Shared Cinema Primitives + Vox Transitions/Audio/Captions | `[x]` | `b703ef57` | test-shared-transitions-ratio 11/11, test-vox-transitions-audio 9/9, phase5b-transitions 4/4, phase5c-sound 6/6, phase6b-captions 7/7, phase5a-dna 7/7, phase5b-motion 5/5, vox-own-frame 5, vox-places ok, sfx-optin 2, vox-thumbnails-168 11/11; tsc not run (per rules) |
| **2B** | Phase 2 | Edit & Pacing Director + Cross-Engine Cinematography DNA | `[x]` | `75805a0d` | test-edit-director 12/12, shared-transitions-ratio 11/11, vox-transitions-audio 9/9, authored-lock ok, phase5a-dna 7/7, phase6a-identity 9/9, phase5b-motion 5/5, phase5b-transitions 4/4, phase6b-captions 7/7, p9a-vox 25/25, vox-own-frame 5; test-authorship-gate 59 pass / 3 FAIL (concept-refusal checks) - identical at HEAD b703ef57, pre-existing; tsc not run |
| **2C** | Phase 2 | Melies Physical-Cause Prompt Grammar | `[x]` | `a959ddf9` | test-melies-prompt-grammar 7/7, plan-bible-grounding all passed, vox-places 13 ok, vox-cinema 8/8, cinema-scene-fields 5/5, phase5a-dna 7/7, p9a-vox 25/25, vox-own-frame 5, edit-director 12/12; test-bible-integrity 20 pass / 2 FAIL (STRATEGY_ACTION_SCHEMA_EXTERNAL) - identical at HEAD 75805a0d, pre-existing; tsc not run |
| **3A** | Phase 3 | Vox EXPLAINS Boosters & Grounded Diagrams Unlock | `[x]` | `a3721aeb` | test-vox-diagrams-and-cinema 10/10, vox-cinema 8/8, p9a-vox 25/25, vox-own-frame 5, vox-places ok, vox-p0-bugs 10/10, vox-transitions-audio 9/9, melies-prompt-grammar 7/7, edit-director 12/12, vox-thumbnails-168 11/11, shared-transitions-ratio 11/11; tsc not run |
| **3B** | Phase 3 | Antidote EXPLAINS Boosters & 4-Layer Vocab Sync | `[x]` | `256976bf` | cinema-scene-fields 5/5, scene-event-timing 10/10, melies-camera-light 7/7, melies-explains-staging 8/8, phase4-cinema 11/11, phase5a-dna 7/7, phase5b-motion 5/5, phase5b-transitions 4/4, bugfixes-v2 20/20, mobile-legibility 17/17, authored-lock ok, edit-director 12/12; tsc not run |
| **3C** | Phase 3 | Automated Melies Craft QA, Geometry Coverage & Final Verification | `[x]` | this commit (`git log --grep='Step 3C'`) | ci-run-tests --jobs=4: 201 pass, 0 NEW fail, 9 known baseline, 0 baseline fixed (210 tests); qa-layout-geometry-10x 7/7, qa-melies-craft 10/10, phase4-cinema 11/11, phase5b-motion 5/5, phase6c-explains 11/11, phase6e-explain-fill 6/6; tsc not run (Actions) |

---

## 5. Detailed 10-Step Technical Specification (`1A`–`3C`)

### Step 1A — Vox P0 Bugfixes & CPU Hot-Path Removal
- `src/components/remocn/rolling-number.tsx:18,128-135` (`RollingNumber`) + `src/engines/vox/scenes.tsx:224-231` (`StatScene`): add `durationFrames?: number` (default `Math.min(durationInFrames, 45)`), pass `Math.min(60, Math.max(24, Math.round(beat.durationFrames * 0.45)))`.
- `src/components/remocn/strikethrough-replace.tsx:4-15,30-38` (`StrikethroughReplace`) + `src/engines/vox/scenes.tsx:354-362` (`CompareScene`): add `durationFrames?: number` (default `Math.min(durationInFrames, 90)`), pass `Math.min(120, Math.max(45, Math.round(beat.durationFrames * 0.65)))`.
- `src/components/remocn/animated-line-chart.tsx:4-18,36,67-72` (`AnimatedLineChart`) + `src/engines/vox/scenes.tsx:477-489` (`ChartScene`): add `durationFrames?: number` (default `Math.min(durationInFrames, 90)`), pass `Math.min(120, Math.max(36, Math.round(beat.durationFrames * 0.6)))`.
- `src/engines/vox/overlays.tsx:15-47` (`ChapterOverlay`): wrap active chapter card body / `<InkUnderline>` in `<Sequence from={active.fromFrame} durationInFrames={hold} layout="none">`. Preserve `form.parts.length < 3`, `{word}</span>`, `word = "CHAPTER"`.
- `scripts/plan-vox.js:911`: copy `d.storyboard.onScreenText.trim()` onto `props.onScreenText` when non-empty and not `/^none$/i` (fixes live `test-p9a-vox.js` failure).
- `src/engines/vox/desk.tsx:69-70,95`, `src/engines/vox/captions.tsx:49,87`, `src/engines/vox/infographics.tsx:84`: replace `motionY = (frame * 0.12) % 20` and `Math.sin` wobble with bounded monotonic `interpolate`; delete all 3 CSS `transition:` rules; delete `backdropFilter: "blur(12px)"` in `captions.tsx:49` (keep `rgba(18, 20, 24, 0.90)` + `borderRadius: 16`).
- `src/components/remocn/brush.tsx:120-155` + `ink-underline.tsx`, `scribble-circle.tsx`, `ink-arrow.tsx`: default `grain = 0` and short-circuit `BrushGrain` to `null` when `grain <= 0`.
- `src/engines/vox/cartography.tsx:18-37,340-392`: add `middleEast` to `CONTINENTS`, add `REGION_META` (`pin`, `grid`, `scale`) + optional `pinCoord?: [number, number]`.
- **Tests:** `node scripts/test-p9a-vox.js` (25/25 PASS), `node scripts/test-vox-own-frame.js`, new `scripts/test-vox-p0-bugs.js`, `npx tsc --noEmit`.

### Step 1B — Antidote P0 Bugfixes, 34-File Phone Legibility & CPU Cleanup
- `src/engines/antidote/components/AudioEngine.tsx:47-177`, `scripts/lib/antidote-audio-director.js:73-208`, `src/engines/antidote/schema.ts:1918`: deduplicate `scene.audioEvents` vs `globalEvents` by `${absFrame}:${evt.type}` (±1f) and `source === "scene"`, route procedural fallback through `SOFT_SKIP`/`resolveSfxFile()`/`gainOf()`, add `"softFoley"` to `schema.ts:1918`.
- `src/engines/antidote/components/AnnotatedScene.tsx:147-511`: export `tourToScreen(x, y, tour)` and render leader lines, label chips, connector verb pills, and stickers in a screen-space sibling layer clamped to `x ∈ [180, 1740]`, `y ∈ [safeReadTop + half, SAFE_READ_BOTTOM_Y - half]`.
- **34-file phone legibility sweep:** Wrap all bare `<46px` font literals in `fs(N)` across all 17 remaining 10x devices + `Backdrop.tsx`, `ChapterCard.tsx`, `Diagram.tsx`, `FormBoard.tsx`, `FormTrack.tsx`, `RelationshipStage.tsx`, `RetentionHUD.tsx`. Expand `PHONE_DEVICES` in `scripts/test-mobile-legibility.js:21` to 34 files.
- `Backdrop.tsx:183,486,515,738-741,1156-1169`, `Diagram.tsx:396,419`, `Scene.tsx:243-244,269,486-490`, `movements.ts:47,63-71,303-367`, `RetentionHUD.tsx:105,189,250`, `plan-antidote.js:1555`, `CutoutStage.tsx:53,131`, `ToldStage.tsx:209,252`, `CinemaLight.tsx:87,159`: remove `"48-HOUR VALIDATION"`, kill idle `Math.sin` wobble, remove `RetentionHUD` `backdropFilter: blur(20px)` + CSS `transition`, remove `blur: 5` & `depthCarry` `blur(6px)`, freeze DOF blur denominator to `cam0.k`/`sc0.k`, skip `CinemaLight` `GRAIN` when `ad?.dnaTexture` is active.
- **Tests:** `node scripts/test-mobile-legibility.js`, `test-sfx-optin.js`, `test-antidote-phase3-fixes.js`, `test-antidote-phase4-cinema.js`, `test-antidote-phase5b-motion.js`, new `scripts/test-antidote-bugfixes-v2.js`, `npx tsc --noEmit`.

### Step 1C — Pipeline, Flux Budget & Asset-Verification Reliability
- `scripts/lib/explain-assets.js:95-101` (`continuityOf({ isCutout })`) + `scripts/lib/build-10x-prompts.js:113-142,288-299` + `scripts/antidote-v2-pilot/generate-assets.py:79-92`: omit `world:`/`place` on cutouts, enforce 800-char Flux budget at merge (`PROMPT_OVER_BUDGET`), scan `poses[].image` in `collectReferencedImages()`.
- `scripts/gen-vox-images.py:217-275`: bounded `ThreadPoolExecutor(max_workers=3)` (`--concurrency=3`, `1` when `FLUX_INVOKE_URL_FOR_TESTS` set), `timeout=60`, 4-failure circuit breaker, reconcile dangling `props.cinema.{right,cut}` on failure.
- `scripts/cutout.py:60-63`: reconcile dangling `props.cinema.cut` on cutout failure.
- `scripts/gen-thumbnail.py:25-34` (port `_main_checkout_env()`), `scripts/render-thumbnails.js` (per-page timeout + fail-fast on missing concept image).
- `scripts/mute-test.js:157-184` (`collectCloudExtraAssets`): include `meta.placeImages`, `meta.places`, `meta.artDirection?.bgImage`, `mo-photoshop-background.png` for Vox, and `list[idx - 1]` when `sc.transition?.frames > 0`.
- `scripts/lib/preview-ready-checks.js:62-97`: check `meta.placeImages`/`places` and `d.cinema.{right,cut}`.
- `scripts/verify-assets.js:14`: use deep asset scan (`assetsFromConfig` pattern).
- `scripts/lib/explains-lint.js:24,54-63`: count `scene.upClose` in `hasPicture()`.
- `scripts/preview-state.js` & `scripts/lib/visual-dna.js`: skip flat-rig `entities` step for `cinema >= 4 && castMode === "illustrated" && !minorHarm`; stop mutating tracked `data/visual-dna-registry.json` during prep.
- **Tests:** `test-antidote-phase6e-explain-fill.js`, `test-preview-ready-checks.js`, `test-gen-vox-images.js`, new `scripts/test-flux-cutout-budget.js` & `scripts/test-mute-cloud-assets.js`.

### Step 1D — Vox Thumbnail Overhaul
- `src/engines/vox/thumbnail.tsx:191-625`:
  - `FullBleed` (L385): delete `brightness(0.35)`, render `<TreatedPhoto dim={0.92} ... />` + `<Scrim pos={g.textPos} />` + `GrammarHook` + `HookRule` + `BookAnchor` + `legibleAccent`.
  - `SplitFace` & `PortraitRight`: wire full `ThumbGrammar` (`textPos`, `type`, `treatment`, `accent`) + `BookAnchor` + `objectFit: "cover"` (zero letterbox).
  - Add `MagazineCover` (`magazine-cover`): upper ~28% clean masthead band + uncrushed 72% hero image + `BookAnchor`. Retire `Spine` on grammar layouts; zero `CTR_YELLOW`.
- `src/engines/thumbnail-shared.ts:17,113-125` & `scripts/lib/thumbnail-grammar.js:23-47`: register all 5 Vox layouts in `AUTO_LAYOUTS.vox` and `USES` (`["cinematic-bleed", "split-face", "full-bleed", "portrait-right", "magazine-cover"]`).
- `scripts/render-thumbnails.js` & `scripts/thumbnail-art-director.js`: fallback `book.json.palette` -> `book.visualDna?.palette` -> `resolvePalette(slug)`.
- **Tests:** `node scripts/test-thumbnail-grammar.js`, new `scripts/test-vox-thumbnails-168.js`, `npx tsc --noEmit`.

### Step 2A — Shared Cross-Engine Cinema Primitives + Vox Transitions/Audio/Captions
- Extract `src/engines/shared/{Transition.tsx,MusicBed.tsx,camera.ts,RatioSwitch.tsx}` with 1-line re-export shims in `src/engines/antidote/components/{Transition,MusicBed}.tsx` (`FrameAndSurface.tsx` stays hook-free!).
- Add `cutKind?: "axial" | "smash"` on `transitionSchema` (`antidote/schema.ts`, `vox/schema.ts`) and `staticHold?: boolean` on scene/beat schemas.
- `src/engines/antidote/index.tsx` & `src/engines/vox/index.tsx`: derive `exitTransition` dynamically from `next.transition` (keep `L149` test regex intact); mount `<RatioSwitch>` (`"16:9" | "2.39:1"`).
- `src/engines/vox/index.tsx:44-65`, `vox/shared.tsx:148-152`, `vox/cinema.tsx:65-74`: overlap mounting (`fromFrame - transIn`), disable 8f/6f opacity-dip when `beat.transition != null`, `PlaceImage` 12f crossfade (`backgrounds.tsx:31-54`), `sfxPack: "softFoley"` (`vox/sfx.tsx`), opt-in `<MusicBed>` (`mode: "hookOnly"`), and unified 6-axis `CaptionRecipe` + `dnaFonts` (`vox/captions.tsx`, `vox/cinema.tsx`).
- **Tests:** `test-antidote-phase5b-transitions.js`, `test-antidote-phase5c-sound.js`, `test-antidote-phase6b-captions.js`, `test-antidote-phase5a-dna.js`, new `scripts/test-shared-transitions-ratio.js` & `scripts/test-vox-transitions-audio.js`, `npx tsc --noEmit`.

### Step 2B — Deterministic Edit & Pacing Director + Cross-Engine Cinematography DNA
- `[NEW] scripts/lib/edit-director.js`:
  - `planEditGrammar(scenesOrBeats, { engine, dna, opening, formParts, fps })`: 60–70% Hard Cuts (`cutKind: "axial" | "smash"`), 30–40% zero-blur two-sided seams, stillness before `heroMoment` / `smash`, never touches `continueFromPrev: true` or authored `transitionOverride`.
  - `fillMotionDroughts(scenesOrBeats, { fps })`: skips `heroMoment || staticHold`; spreads unanchored `annotatedScene` spotlights (`at == null`), synthesizes word-anchored `cameraBeats` on `cutoutStage` without authored `cameraBeats`, and writes `camera.focalPushes` on single-plate beats & Vox `anchors[]` beats.
- `scripts/lib/visual-dna.js:236-356`: engine-aware `planDna()` + `cinematography: { editingStyle, cameraTempo, colorContract }` + `voxArtFromDna()`.
- Wire into `scripts/plan-antidote.js:1479,1569`, `scripts/plan-vox.js:1120-1165`, `scripts/lib/cold-open.js:65-88`, `scripts/lib/style-packs.js:11-18`, `scripts/lib/qa-motion-pacing.js:20-57`.
- **Tests:** `test-authored-lock.js`, `test-authorship-gate.js`, `test-antidote-phase5a-dna.js`, `test-antidote-phase5b-motion.js`, new `scripts/test-edit-director.js`.

### Step 2C — Melies Physical-Cause Prompt Grammar
- `scripts/plan-vox.js:641-668` (`imagePrompt`, `placePrompt`): remove `"cinematic, filmic, atmospheric, 8k"`, inject physical stand/distance, motivated key source/side/hardness, figure-ground tonal split, and `places[id].{light,stand}`.
- `scripts/plan-bible.js:561-585`: additive `places[id].{light,stand}`, `world.colorContract`, `heroMoments[].shots`.
- `scripts/lib/cinema-rules.js:47-111` & `scripts/lib/vox-cinema.js:40-55`: inject Melies 5-slot prompt formula, ban vague mood buzzwords, document exact cutout char budget.
- **Tests:** `test-plan-bible-grounding.js`, `test-vox-places.js`, `test-vox-cinema.js`, `npx tsc --noEmit`.

### Step 3A — Vox EXPLAINS Boosters & Grounded Diagrams Unlock
- `scripts/plan-vox.js:359-460,853-863`: `groundedPayload(type, text, d)` accepts validated author-grounded `flowNodes`, `networkNodes`/`networkLinks`, `trendPoints`, `chartData`/`chartLabels`, `mapRegion`/`mapRoute`/`mapPin`; period/genre-aware `docTypeOf()` prevents `declassified` on non-espionage historical novels; deterministic anti-run `layoutVariant` on `imagefocus`.
- `scripts/storyboard.js:758-772,1568-1595`: expose `trendline|dataviz|network` + diagram schemas in `rulesVox()` and validate on merge.
- `src/engines/vox/scenes-journalism.tsx:29`, `scenes.tsx:250-340`, `cinema.tsx:14-211`: default `DocumentScene` fallback to `"newspaper"`, add `(x,y)` spatial `NoteLayer` to `ImageFocusScene`, add `matchAxis` (`Match Split`) to `CinemaSplit`, CPU-safe `rackFocus` radial spotlight + `cut` depth/silhouette (`Shadow Box`) to `CinemaPanel`, raise cinema budget to `25–45%` (`test-vox-cinema.js:46`).
- **Tests:** `test-vox-cinema.js`, new `scripts/test-vox-diagrams-and-cinema.js`, `npx tsc --noEmit`.

### Step 3B — Antidote EXPLAINS Boosters & 4-Layer Vocab Sync
- 4-layer sync (`antidote/schema.ts` ↔ `antidote-10x-keys.js` ↔ `storyboard.js` ↔ `plan-antidote.js`) + top-level loops in `compile-10x-cues.js:141` and `scene-event-timing.js:33` (`staticHold`, `epiphany`, `rackFocus`, `camera.focalPushes`, `matchLine`, `focalY`, `blocking`, `plane`, `fromActor`/`toActor`/`verb`, `ComicStrip layout: "fragments"`).
- `BeforeAfterWipe.tsx` & `ComparisonGrid.tsx`: collinear `matchLine` + `focalY` (`Match Split`).
- `CutoutStage.tsx`: multi-plane `plane` (`far|mid|near`) parallax, midpoint actor-to-actor `connectors[]`, `blocking: "standard"|"shortSide"|"tightHeadroom"|"openHeadroom"` + hard `minTop + 8` head anti-crop.
- `ComicStrip.tsx`: `layout: "fragments"` (`minorHarm`-safe diagonal causal shards + verb stamp).
- `CutoutStage.tsx` / `AnnotatedScene.tsx` / `CinemaLight.tsx`: CPU-safe `rackFocus` (0-blur luminance/contrast/radial scrim) & `epiphany` timed light lift.
- **Tests:** `test-cinema-scene-fields.js`, `test-scene-event-timing.js`, new `scripts/test-melies-camera-light.js` & `scripts/test-melies-explains-staging.js`, `npx tsc --noEmit`.

### Step 3C — Automated Melies Craft QA, Geometry Coverage & Final Verification
- `scripts/lib/qa-layout-geometry.js:78-110`: cover top-8 10x devices (`annotatedScene`, `cutoutStage`, `upClose`, `beforeAfterWipe`, `comparisonGrid`, `mechanismChain`, `comicStrip`, `hookPoster`) + Vox cinema overlays.
- `[NEW] scripts/lib/qa-melies-craft.js` → `scripts/cinema-audit.js:51-91` Area 8 (`UNMOTIVATED_TRANSITION_SPAM`, `NO_BASELINE_CONTRAST`, `AXIS_FLIP_180`, `DEAD_STRETCH_ON_NON_HERO`, `MOOD_BUZZWORD_PROMPT`, `EXPLAINS_CEILING`).
- `scripts/lib/explains-lint.js:84-115`: `beforeAfterWipe`/`comparisonGrid` state-delta check + Vox causal opportunity routing.
- **Tests:** new `scripts/test-qa-layout-geometry-10x.js` & `scripts/test-qa-melies-craft.js`, full `node scripts/ci-run-tests.js`, `npx tsc --noEmit`, append `AGENT_LOG.md` changelog entry.

---

## 6. Ready-to-Paste Prompts for Claude Sonnet 5.5

> **How to use:** Paste **Prompt 1A** to Sonnet 5.5. When Sonnet finishes, paste its **Handoff Report** back to the Coordinator for verification, then paste the next prompt.

### Standard Handoff Report Format (Included in Every Prompt)
Sonnet 5.5 must end every step with:
- **Step & Commit SHA:** `git log -n 1 --oneline`
- **Changed Files:** exact list
- **Tests Run & Exact Counts:** command + pass/fail output
- **Deviations / Surprises:** any unexpected behavior or skipped item

---

### Prompt 1A — Vox P0 Bugfixes & CPU Hot-Path Removal
```text
You are executing Step 1A of docs/MELIES-CINEMA-ROADMAP.md.

WORKING DIRECTORY & SAFETY RULES:
- Work ONLY in C:\Users\savas\Cursor\Remotion\wt-melies-cinema on branch dev/melies-cinema.
- NEVER modify c:\Users\savas\Cursor\Remotion\test, wt-antidote-v2, any wt-book-*, or PUBLISHED_BOOKS.md.
- NEVER push to any remote.

INSTRUCTIONS:
1. Read docs/MELIES-CINEMA-ROADMAP.md (Operating Rules, Section 3 CI Landmines, and Step 1A).
2. Implement Step 1A ONLY:
   - Add beat-local `durationFrames?: number` to RollingNumber, StrikethroughReplace, and AnimatedLineChart and pass beat-scaled durations from StatScene, CompareScene, and ChartScene.
   - Wrap ChapterOverlay's active chapter card in `<Sequence from={active.fromFrame} durationInFrames={hold} layout="none">` while keeping test-vox-own-frame.js assertions intact.
   - Copy `d.storyboard.onScreenText` onto `props.onScreenText` in scripts/plan-vox.js:911 (fixes live test-p9a-vox.js failure).
   - Fix DeskPerspective modulo jump and remove CSS `transition:` in desk.tsx, captions.tsx, infographics.tsx; remove `backdropFilter: "blur(12px)"` in vox/captions.tsx; default `grain = 0` in BrushGrain/ink-underline/scribble-circle/ink-arrow.
   - Add `middleEast` to CONTINENTS and dynamic REGION_META pin/grid/scale to GeoMap in vox/cartography.tsx.
3. Create scripts/test-vox-p0-bugs.js (esbuild SSR + pure checks) and run:
   - node scripts/test-p9a-vox.js
   - node scripts/test-vox-own-frame.js
   - node scripts/test-vox-p0-bugs.js
   - npx tsc --noEmit
4. Mark Step 1A as `[x]` in docs/MELIES-CINEMA-ROADMAP.md Progress Tracker with commit SHA and test summary, then make ONE scoped local commit (explicit paths).
5. Return a concise Handoff Report (Commit SHA, Changed Files, Exact Test Counts, Deviations).
```

### Prompt 1B — Antidote P0 Bugfixes, 34-File Legibility & CPU Cleanup
```text
You are executing Step 1B of docs/MELIES-CINEMA-ROADMAP.md in C:\Users\savas\Cursor\Remotion\wt-melies-cinema (branch dev/melies-cinema). NEVER touch c:\Users\savas\Cursor\Remotion\test or push.

1. Read docs/MELIES-CINEMA-ROADMAP.md (Section 3 Landmines + Step 1B).
2. Implement Step 1B ONLY:
   - Fix AudioEngine.tsx + antidote-audio-director.js SFX double-mount bug, route procedural fallback through softFoley, and add `"softFoley"` to antidote/schema.ts:1918.
   - Fix AnnotatedScene.tsx camera-tour label/sticker/verb-pill blowup by projecting them to screen space via `tourToScreen()` clamped to `[safeReadTop, SAFE_READ_BOTTOM_Y]`.
   - Wrap all remaining `<46px` bare font literals in `fs(N)` across the 17 unchecked 10x devices + 7 non-10x files, and expand PHONE_DEVICES in scripts/test-mobile-legibility.js to 34 files.
   - Remove Backdrop.tsx `"48-HOUR VALIDATION"`, kill idle `Math.sin` wobble, remove RetentionHUD `backdropFilter` + CSS `transition`, remove plan-antidote.js:1555 `blur: 5` & Scene.tsx `depthCarry` `blur(6px)`, freeze DOF blur denominator to `cam0.k`/`sc0.k` in CutoutStage & ToldStage, and skip CinemaLight `GRAIN` when `ad?.dnaTexture` is active.
3. Create scripts/test-antidote-bugfixes-v2.js and run:
   - node scripts/test-mobile-legibility.js
   - node scripts/test-sfx-optin.js
   - node scripts/test-antidote-phase3-fixes.js
   - node scripts/test-antidote-phase4-cinema.js
   - node scripts/test-antidote-phase5b-motion.js
   - node scripts/test-antidote-bugfixes-v2.js
   - npx tsc --noEmit
4. Update Progress Tracker in docs/MELIES-CINEMA-ROADMAP.md, make ONE scoped local commit, and return your Handoff Report.
```

### Prompt 1C — Pipeline, Flux Budget & Asset-Verification Reliability
```text
You are executing Step 1C of docs/MELIES-CINEMA-ROADMAP.md in C:\Users\savas\Cursor\Remotion\wt-melies-cinema (branch dev/melies-cinema). NEVER touch c:\Users\savas\Cursor\Remotion\test or push.

1. Read docs/MELIES-CINEMA-ROADMAP.md (Section 3 Landmines + Step 1C).
2. Implement Step 1C ONLY:
   - Fix 800-char Flux cutout overflow in explain-assets.js (`isCutout` omits `world:`/`place`), build-10x-prompts.js (`PROMPT_OVER_BUDGET` + scan `poses[].image`), and generate-assets.py.
   - Add `--concurrency=3` (1 when `FLUX_INVOKE_URL_FOR_TESTS` set) + `props.cinema.*` reconcile to gen-vox-images.py; add `cinema.cut` reconcile to cutout.py.
   - Port `_main_checkout_env()` to gen-thumbnail.py and add fail-fast missing-image guard to render-thumbnails.js.
   - Fix mute-test.js `collectCloudExtraAssets` (`placeImages`, `places`, `bgImage`, `mo-photoshop-background.png`, transition neighbor `list[idx-1]`), preview-ready-checks.js (`placeImages`, `cinema.{right,cut}`), verify-assets.js (deep scan), explains-lint.js (`upClose`), preview-state.js (skip flat-rig `entities` for illustrated 10x books), and stop mutating tracked data/visual-dna-registry.json during prep.
3. Create scripts/test-flux-cutout-budget.js and scripts/test-mute-cloud-assets.js, and run:
   - node scripts/test-antidote-phase6e-explain-fill.js
   - node scripts/test-preview-ready-checks.js
   - node scripts/test-gen-vox-images.js
   - node scripts/test-flux-cutout-budget.js
   - node scripts/test-mute-cloud-assets.js
4. Update Progress Tracker in docs/MELIES-CINEMA-ROADMAP.md, make ONE scoped local commit, and return your Handoff Report.
```

### Prompt 1D — Vox Thumbnail Overhaul
```text
You are executing Step 1D of docs/MELIES-CINEMA-ROADMAP.md in C:\Users\savas\Cursor\Remotion\wt-melies-cinema (branch dev/melies-cinema). NEVER touch c:\Users\savas\Cursor\Remotion\test or push.

1. Read docs/MELIES-CINEMA-ROADMAP.md (Section 3 Landmines + Step 1D).
2. Implement Step 1D ONLY:
   - In src/engines/vox/thumbnail.tsx: remove `brightness(0.35)` from FullBleed and use TreatedPhoto + directional Scrim + GrammarHook + HookRule + BookAnchor + legibleAccent.
   - Wire full ThumbGrammar + BookAnchor + `objectFit: "cover"` into SplitFace and PortraitRight.
   - Add `MagazineCover` (`magazine-cover`) layout, register all 5 Vox layouts in thumbnail-shared.ts (`AUTO_LAYOUTS.vox`) and scripts/lib/thumbnail-grammar.js (`USES`), and add `visualDna.palette` fallback in render-thumbnails.js / thumbnail-art-director.js. Keep `CTR_YELLOW` absent.
3. Create scripts/test-vox-thumbnails-168.js and run:
   - node scripts/test-thumbnail-grammar.js
   - node scripts/test-vox-thumbnails-168.js
   - npx tsc --noEmit
4. Update Progress Tracker in docs/MELIES-CINEMA-ROADMAP.md, make ONE scoped local commit, and return your Handoff Report.
```

### Prompt 2A — Shared Cinema Primitives + Vox Transitions/Audio/Captions
```text
You are executing Step 2A of docs/MELIES-CINEMA-ROADMAP.md in C:\Users\savas\Cursor\Remotion\wt-melies-cinema (branch dev/melies-cinema). NEVER touch c:\Users\savas\Cursor\Remotion\test or push.

1. Read docs/MELIES-CINEMA-ROADMAP.md (Section 3 Canonical Contracts & Landmines + Step 2A).
2. Implement Step 2A ONLY:
   - Extract src/engines/shared/{Transition.tsx,MusicBed.tsx,camera.ts,RatioSwitch.tsx} with 1-line re-export shims in src/engines/antidote/components/{Transition,MusicBed}.tsx. Keep FrameAndSurface.tsx 100% hook-free!
   - Keep all 26 transition types byte-identical; add `cutKind?: "axial" | "smash"` on `cut` and top-level `staticHold?: boolean` in both schemas.
   - Derive `exitTransition` dynamically in both antidote/index.tsx and vox/index.tsx (preserve `test-antidote-phase5b-transitions.js:149` exact regex by appending `|| nextTransition?.cutKind === "smash"` after `"matchCut"`).
   - Mount `<RatioSwitch>` (`"16:9" | "2.39:1"`) in both `index.tsx` files.
   - Wire Vox overlap transitions, disable opacity-dip when `beat.transition != null`, add `PlaceImage` 12f crossfade, `softFoley` in vox/sfx.tsx, opt-in `<MusicBed>` (`mode: "hookOnly"`), and unified 6-axis `CaptionRecipe` in vox/captions.tsx & vox/cinema.tsx.
3. Create scripts/test-shared-transitions-ratio.js and scripts/test-vox-transitions-audio.js, and run:
   - node scripts/test-antidote-phase5b-transitions.js
   - node scripts/test-antidote-phase5c-sound.js
   - node scripts/test-antidote-phase6b-captions.js
   - node scripts/test-antidote-phase5a-dna.js
   - node scripts/test-shared-transitions-ratio.js
   - node scripts/test-vox-transitions-audio.js
   - npx tsc --noEmit
4. Update Progress Tracker in docs/MELIES-CINEMA-ROADMAP.md, make ONE scoped local commit, and return your Handoff Report.
```

### Prompt 2B — Deterministic Edit & Pacing Director + Cross-Engine Cinematography DNA
```text
You are executing Step 2B of docs/MELIES-CINEMA-ROADMAP.md in C:\Users\savas\Cursor\Remotion\wt-melies-cinema (branch dev/melies-cinema). NEVER touch c:\Users\savas\Cursor\Remotion\test or push.

1. Read docs/MELIES-CINEMA-ROADMAP.md (Section 3 Canonical Contracts & Landmines + Step 2B).
2. Implement Step 2B ONLY:
   - Create scripts/lib/edit-director.js (`planEditGrammar` + `fillMotionDroughts`) obeying Invariant 1 (`_authorship.lock` untouched; never touch `continueFromPrev: true` or authored `transitionOverride`; skip `heroMoment || staticHold`).
   - Make scripts/lib/visual-dna.js `planDna()` engine-aware with `cinematography: { editingStyle, cameraTempo, colorContract }` and `voxArtFromDna()`.
   - Wire into plan-antidote.js, plan-vox.js, cold-open.js, style-packs.js, and qa-motion-pacing.js (count `camera.focalPushes` and exempt `heroMoment || staticHold`).
3. Create scripts/test-edit-director.js and run:
   - node scripts/test-authored-lock.js
   - node scripts/test-authorship-gate.js
   - node scripts/test-antidote-phase5a-dna.js
   - node scripts/test-antidote-phase5b-motion.js
   - node scripts/test-edit-director.js
   - npx tsc --noEmit
4. Update Progress Tracker in docs/MELIES-CINEMA-ROADMAP.md, make ONE scoped local commit, and return your Handoff Report.
```

### Prompt 2C — Melies Physical-Cause Prompt Grammar
```text
You are executing Step 2C of docs/MELIES-CINEMA-ROADMAP.md in C:\Users\savas\Cursor\Remotion\wt-melies-cinema (branch dev/melies-cinema). NEVER touch c:\Users\savas\Cursor\Remotion\test or push.

1. Read docs/MELIES-CINEMA-ROADMAP.md (Step 2C).
2. Implement Step 2C ONLY:
   - Upgrade scripts/plan-vox.js:641-668 (`imagePrompt`, `placePrompt`) to replace vague mood labels with physical stand/distance, motivated key source/side/hardness, figure-ground separation, and `places[id].{light,stand}`.
   - Extend scripts/plan-bible.js:561-585 with additive `places[id].{light,stand}`, `world.colorContract`, and `heroMoments[].shots`.
   - Inject Melies's 5-slot physical prompt formula and buzzword bans into scripts/lib/cinema-rules.js and scripts/lib/vox-cinema.js.
3. Run:
   - node scripts/test-plan-bible-grounding.js
   - node scripts/test-vox-places.js
   - node scripts/test-vox-cinema.js
   - npx tsc --noEmit
4. Update Progress Tracker in docs/MELIES-CINEMA-ROADMAP.md, make ONE scoped local commit, and return your Handoff Report.
```

### Prompt 3A — Vox EXPLAINS Boosters & Grounded Diagrams Unlock
```text
You are executing Step 3A of docs/MELIES-CINEMA-ROADMAP.md in C:\Users\savas\Cursor\Remotion\wt-melies-cinema (branch dev/melies-cinema). NEVER touch c:\Users\savas\Cursor\Remotion\test or push.

1. Read docs/MELIES-CINEMA-ROADMAP.md (Section 3 Landmines + Step 3A).
2. Implement Step 3A ONLY:
   - Upgrade `groundedPayload(type, text, d)` in scripts/plan-vox.js to accept validated author-grounded `flowNodes`, `networkNodes`/`networkLinks`, `trendPoints`, `chartData`/`chartLabels`, `mapRegion`/`mapRoute`/`mapPin`; make `docTypeOf()` period/genre-aware; add anti-run `layoutVariant` on `imagefocus`.
   - Expose diagram schemas in scripts/storyboard.js `rulesVox()` and validate on merge.
   - Default DocumentScene fallback to `"newspaper"`, add `(x,y)` spatial `NoteLayer` to ImageFocusScene, add `matchAxis` (`Match Split`) to CinemaSplit, CPU-safe `rackFocus` radial spotlight + `cut` depth/silhouette (`Shadow Box`) to CinemaPanel, and raise cinema budget to 25–45% (update test-vox-cinema.js:46).
3. Create scripts/test-vox-diagrams-and-cinema.js and run:
   - node scripts/test-vox-cinema.js
   - node scripts/test-vox-diagrams-and-cinema.js
   - npx tsc --noEmit
4. Update Progress Tracker in docs/MELIES-CINEMA-ROADMAP.md, make ONE scoped local commit, and return your Handoff Report.
```

### Prompt 3B — Antidote EXPLAINS Boosters & 4-Layer Vocab Sync
```text
You are executing Step 3B of docs/MELIES-CINEMA-ROADMAP.md in C:\Users\savas\Cursor\Remotion\wt-melies-cinema (branch dev/melies-cinema). NEVER touch c:\Users\savas\Cursor\Remotion\test or push.

1. Read docs/MELIES-CINEMA-ROADMAP.md (Section 3 Landmines + Step 3B).
2. Implement Step 3B ONLY:
   - Sync all 4 layers (`antidote/schema.ts` <-> `antidote-10x-keys.js` <-> `storyboard.js` <-> `plan-antidote.js`) plus top-level loops in `compile-10x-cues.js` and `scene-event-timing.js` (`test-cinema-scene-fields.js:43` tail preserved!).
   - Add `matchLine`/`focalY` (`Match Split`) to BeforeAfterWipe & ComparisonGrid; add `plane` parallax, midpoint actor `connectors[]`, `blocking`, and `minTop + 8` anti-crop to CutoutStage; add `layout: "fragments"` to ComicStrip; add CPU-safe `rackFocus` & `epiphany` light lift.
3. Create scripts/test-melies-camera-light.js and scripts/test-melies-explains-staging.js, and run:
   - node scripts/test-cinema-scene-fields.js
   - node scripts/test-scene-event-timing.js
   - node scripts/test-melies-camera-light.js
   - node scripts/test-melies-explains-staging.js
   - npx tsc --noEmit
4. Update Progress Tracker in docs/MELIES-CINEMA-ROADMAP.md, make ONE scoped local commit, and return your Handoff Report.
```

### Prompt 3C — Automated Melies Craft QA, Geometry Coverage & Final Verification
```text
You are executing Step 3C (FINAL) of docs/MELIES-CINEMA-ROADMAP.md in C:\Users\savas\Cursor\Remotion\wt-melies-cinema (branch dev/melies-cinema). NEVER touch c:\Users\savas\Cursor\Remotion\test or push.

1. Read docs/MELIES-CINEMA-ROADMAP.md (Step 3C).
2. Implement Step 3C ONLY:
   - Extend scripts/lib/qa-layout-geometry.js to cover the top-8 Antidote 10x devices + Vox cinema overlays.
   - Create scripts/lib/qa-melies-craft.js and wire Area 8 (`meliesCraft`) into scripts/cinema-audit.js (report-only).
   - Add state-delta check & Vox causal opportunity routing to scripts/lib/explains-lint.js.
   - Append a concise entry to AGENT_LOG.md summarizing the dev/melies-cinema 1A-3C implementation.
3. Create scripts/test-qa-layout-geometry-10x.js and scripts/test-qa-melies-craft.js, and run:
   - node scripts/test-qa-layout-geometry-10x.js
   - node scripts/test-qa-melies-craft.js
   - node scripts/ci-run-tests.js
   - npx tsc --noEmit
4. Update Progress Tracker in docs/MELIES-CINEMA-ROADMAP.md (all `[x]`), make ONE scoped local commit, and return your final Handoff Report.
```
