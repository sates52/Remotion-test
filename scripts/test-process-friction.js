#!/usr/bin/env node
"use strict";
// Process frictions from the ninth-house production (2026-12-24). Seconds-long, no render, no network.
const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");

let n = 0;
const t = (name, fn) => { fn(); n++; console.log(`ok ${n} - ${name}`); };
const src = (f) => fs.readFileSync(path.join(__dirname, f), "utf8");

// ── 1. a fallback place is a place (told-compile) ───────────────────────────────────────────────────────────────
const C = require("./lib/told-compile");
const PAL = { ink: "#101820", accent: "#B5121B", paper: "#F4EFE6" };
const words = (s) => s.split(" ").map((w, i) => ({ w, f: i * 12 }));
const SHIP = { label: "THE SHIP", kind: "object", reads: ["ship"], paths: [{ d: "M40 150 H480 V200 H40 Z", fill: "ink" }, { d: "M100 200 V400 H140 V200 Z", fill: "accent" }, { d: "M200 200 V400 H240 V200 Z", fill: "ink" }, { d: "M300 200 V400 H340 V200 Z", fill: "ink" }, { d: "M60 400 H460 V430 H60 Z", fill: "ink" }] };
const YALE = { label: "YALE", kind: "place", backdrop: { viewBox: "0 0 1920 760", sky: "#DAD7E0", ground: "#6E7F5C", pathsFallback: [{ d: "M0 760 V600 H1920 V760 Z", fill: "ink" }], fallback: { read: "castle with clock tower", rounds: 2 } } };

t("told: a place whose backdrop fell back after its blind rounds is the shared set, not an error", () => {
  assert.ok(C.isFallbackPlace(YALE));
  assert.ok(!C.isFallbackPlace({ label: "V", kind: "place" }), "a place never drawn is not a fallback");
  const k = C.compileTold([
    { id: "s1", frames: 300, words: words("the ship came to yale that night"), told: { stage: { layout: "solo", who: ["ship"], at: "yale" } } },
    { id: "s2", frames: 300, words: words("the ship stayed at yale"), told: { stage: { layout: "solo", who: ["ship"], at: "yale" } } },
  ], { ship: SHIP, yale: YALE }, { palette: PAL });
  assert.deepStrictEqual(k.errors, [], JSON.stringify(k.errors));
  assert.ok(!k.stages[0].backdrops, "no backdrop of its own: the shared set shows");
  assert.strictEqual(k.warnings.filter((w) => /yale.*shared set stands in/.test(w.message || w)).length, 1, "said once");
});

t("told: a place with no drawing at all is still refused", () => {
  const k = C.compileTold([{ id: "s1", frames: 300, words: words("the ship came to varna"), told: { stage: { layout: "solo", who: ["ship"], at: "varna" } } }], { ship: SHIP, varna: { label: "VARNA", kind: "place" } }, { palette: PAL });
  assert.ok(k.errors.some((e) => /varna.*not a place with a drawing/.test(e.message)));
});

// ── 2. entity ids are checked at prep ───────────────────────────────────────────────────────────────────────────
t("prep refuses camelCase entity ids before a beat names them (told-compile's own rule)", () => {
  const s = src("storyboard.js");
  assert.ok(s.includes('!/^[a-z][a-z0-9-]*$/.test(id)') && s.includes("told-compile and cast-sheet refuse them later"));
  assert.ok(C.validateEntities({ ilBastone: { label: "IL BASTONE", kind: "place" } }).some((m) => /lower-case letters/.test(m)), "the rule prep mirrors");
});

// ── 3. the blind judge: spellings, and the near miss is reported (still a miss) ──────────────────────────────────
const OD = require("./lib/own-drawings");
t("judge: British / American spellings are one word; synonyms still are not", () => {
  assert.ok(OD.readsAs("a gray hat", ["grey hat"]));
  assert.ok(OD.readsAs("grey hats", ["gray hat"]));
  assert.ok(OD.readsAs("an axe", ["axes"]));
  assert.ok(!OD.readsAs("a cap", ["hat"]), "no synonyms");
});
t("judge: 'baseball bat' against 'wooden baseball bat' is a near miss, not a pass", () => {
  const v = OD.judge([{ key: "bat", hash: "h", intended: "bat", accepted: ["wooden baseball bat"] }], { 1: "baseball bat" });
  assert.strictEqual(v.drawings.bat.ok, false, "the verdict is unchanged");
  assert.deepStrictEqual(v.drawings.bat.near, { reading: "wooden baseball bat", missing: ["wooden"] });
  assert.strictEqual(OD.nearMiss("a wooden club", ["wooden baseball bat"]), null, "the thing itself must be named");
  assert.strictEqual(OD.nearMiss("bat", ["old wooden baseball bat"]), null, "more than one detail missing is a plain miss");
  const ok = OD.judge([{ key: "bat", hash: "h", intended: "bat", accepted: ["baseball bat"] }], { 1: "wooden baseball bat" });
  assert.ok(ok.drawings.bat.ok && !ok.drawings.bat.near);
  for (const f of ["own-icons-sheet.js", "cast-sheet.js"]) assert.ok(src(f).includes("near miss: names the thing"), f);
});

// ── 4. black look-dev images stop before the cloud ──────────────────────────────────────────────────────────────
t("black-images: an almost black PNG is found (skipped without python + PIL)", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "blk-"));
  try {
    const py = spawnSync("python", ["-c", `from PIL import Image\nImage.new('RGB',(32,32),(4,4,4)).save(r'${path.join(dir, "b.png")}')\nImage.new('RGB',(32,32),(90,160,120)).save(r'${path.join(dir, "c.png")}')`]);
    if (py.status !== 0) { console.log("   (python + PIL not available — skipped)"); return; }
    const r = require("./lib/black-images").blackImages([path.join(dir, "b.png"), path.join(dir, "c.png")]);
    assert.deepStrictEqual(r.black.map((f) => path.basename(f)), ["b.png"]);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  const s = src("lookdev-preview.js");
  assert.ok(s.indexOf("blackImages(") > 0 && s.indexOf("blackImages(") < s.indexOf("stills-cloud.js\"), \"push\""), "checked before the cloud push");
  assert.ok(s.includes("colab-flux.py pack --prompts="));
});

// ── 5. single-relation: no candidate where the scene already shows it, none for a violent act on a harm book ─────
t("single-relation scan: 10x device / told stage = visible; a killing on a harm book is rejected", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "sr-"));
  try {
    const B = path.join(root, "books", "demo");
    fs.mkdirSync(B, { recursive: true });
    fs.writeFileSync(path.join(root, "PUBLISHED_BOOKS.md"), "# none\n");
    fs.writeFileSync(path.join(B, "book.json"), JSON.stringify({ engineProfile: { minorHarm: false, violence: "central" } }));
    const sc = (id, narration, extra = {}) => ({ id, shot: "medium", _narration: narration, characters: [{ id: "a" }], ...extra });
    fs.writeFileSync(path.join(B, "config.antidote.json"), JSON.stringify({ meta: {}, scenes: [
      sc("s0", "The long drought drained the river until the old mill finally stopped."),
      sc("s1", "The long drought drained the river until the old mill finally stopped.", { upClose: { image: "x.png" } }),
      sc("s2", "The long drought drained the river until the old mill finally stopped.", { told: { items: [{ id: "mill" }] } }),
      sc("s3", "The jealous rival killed the young singer in the quiet theater that night."),
    ] }));
    const out = path.join(root, "out");
    const r = spawnSync(process.execPath, [path.join(__dirname, "single-relation-scan.js"), "scan", "--slug=demo", `--book-root=${root}`, `--out=${out}`], { encoding: "utf8" });
    assert.strictEqual(r.status, 0, r.stderr);
    const rec = JSON.parse(fs.readFileSync(path.join(out, "candidates.json"), "utf8"));
    assert.deepStrictEqual(rec.candidates.map((c) => c.sceneId), ["s0"]);
    const why = Object.fromEntries(rec.rejected.map((x) => [x.sceneId, x.reason]));
    assert.ok(/authored 10x device/.test(why.s1) && /told stage/.test(why.s2), JSON.stringify(why));
    assert.ok(/violent act on a harm book/.test(why.s3), why.s3);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

console.log(`\n${n} passed`);
