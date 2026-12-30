#!/usr/bin/env node
// A figure scene is framed by its authored shotScale (2026-12-24, ninth-house 120-123: shotScale "wide" was written,
// an insert was drawn — shotScale only reached the light context). shotOverride still wins; told stages / full-stage
// 10x devices are untouched. Runs the REAL merge (--root=<temp>) and planner (--out) on a word-timed fixture.
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");

let failed = 0;
const t = (name, ok, info) => { console.log(`${ok ? "PASS" : "FAIL"} ${name}${!ok && info ? `  (${info})` : ""}`); if (!ok) failed++; };
const REPO = path.join(__dirname, "..");
const { stagingDrift } = require("./lib/authorship");
const CM = require("./lib/cinema-metrics");

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "figure-shotscale-"));
const SLUG = `zz-figure-shotscale-${process.pid}`;
const BOOK = path.join(tmp, "books", SLUG);
const env = { ...process.env, USE_NVIDIA: "0", PRODUCTION_GUARD: "off" };
const SENTENCES = [
  "Welcome to this deep dive into burning crowns.",
  "The old fire still burns across the land.",
  "Luther waits by the gate for the queen.",
  "The crowd stares up at their silent queen.",
  "A storm gathers over the northern mountain pass.",
];
const ts = (s) => { const ms = Math.round(s * 1000); const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, sec = Math.floor(ms / 1000) % 60; return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}.${String(ms % 1000).padStart(3, "0")}`; };
let vtt = "WEBVTT\nKind: captions\nLanguage: en\n\n", clock = 0;
for (const sent of SENTENCES) {
  const words = sent.split(" ");
  const start = clock;
  let line = words[0];
  for (let k = 1; k < words.length; k++) line += `<${ts(start + k * 0.3)}><c> ${words[k]}</c>`;
  const end = start + words.length * 0.3;
  vtt += `${ts(start)} --> ${ts(end)} align:start position:0%\n \n${line}\n\n${ts(end)} --> ${ts(end + 0.01)} align:start position:0%\n${sent}\n\n`;
  clock = end + 1.0;
}
fs.mkdirSync(path.join(BOOK, "storyboard"), { recursive: true });
fs.mkdirSync(path.join(tmp, "data"), { recursive: true });
for (const f of ["shared-generic-motifs.json", "motif-world.json"]) fs.copyFileSync(path.join(REPO, "data", f), path.join(tmp, "data", f));
fs.writeFileSync(path.join(tmp, "fx.vtt"), vtt);
const CAST = { luther: { name: "Luther", role: "a commander", look: "tall man, dark coat" }, narrator: { name: "Narrator", role: "host", look: "host" } };
fs.writeFileSync(path.join(tmp, "cast.json"), JSON.stringify({ cast: CAST }));
fs.writeFileSync(path.join(BOOK, "book.json"), JSON.stringify({ slug: SLUG, title: "Fire Test", author: "A. Writer", genre: "fiction", engine: "antidote" }));
fs.writeFileSync(path.join(BOOK, "story-bible.json"), JSON.stringify({ cast: CAST, visualProvenance: { allowedMotifs: ["fire", "storm"] } }));
const PLAN = path.join(__dirname, "plan-antidote.js");
const base = [PLAN, `--slug=${SLUG}`, "--title=Fire Test", "--author=A. Writer", "--genre=fiction", `--vtt=${path.join(tmp, "fx.vtt")}`, `--cast=${path.join(tmp, "cast.json")}`, "--scene-secs=2"];
const run = (argv) => spawnSync(process.execPath, argv, { encoding: "utf8", cwd: REPO, env });
const read = (p) => (fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : null);
const SB = { claim: "c", concreteVisual: "v", onScreenText: "none", relationToPrevious: "r", addedInformation: "a" };
try {
  run([...base, `--emit-beats=${path.join(tmp, "beats.json")}`]);
  const emitted = read(path.join(tmp, "beats.json"));
  const beats = emitted ? (emitted.beats || emitted) : [];
  const find = (re) => (beats.find((b) => re.test(b.narration || "")) || {}).i;
  const iClose = find(/fire still burns/), iOver = find(/waits by the gate/), iIcon = find(/crowd stares/), iPlain = find(/storm gathers/);
  t("fixture: case sentences are their own beats", [iClose, iOver, iIcon, iPlain].every((k) => k > 0) && new Set([iClose, iOver, iIcon, iPlain]).size === 4, JSON.stringify(beats.map((b) => b.narration)));
  fs.writeFileSync(path.join(BOOK, "storyboard", "beats.json"), JSON.stringify({ beats: beats.map((b) => ({ i: b.i, narration: b.narration })) }));
  const authored = beats.map((b) => {
    const x = { i: b.i, concept: null, diagram: null, callout: null, storyboard: SB };
    if (b.i === iClose) Object.assign(x, { cast: ["luther"], expression: "worried", action: "idle", shotScale: "closeUp", callout: { text: "The old fire", style: "reveal" } });
    if (b.i === iOver) Object.assign(x, { cast: ["luther"], expression: "neutral", action: "idle", shotOverride: "wide", shotScale: "closeUp" });
    if (b.i === iIcon) Object.assign(x, { concept: "fire", shotScale: "medium", callout: { text: "Silent queen", style: "reveal" } });
    if (b.i === iPlain) Object.assign(x, { cast: ["luther"], expression: "worried", action: "idle" });
    return x;
  });
  fs.writeFileSync(path.join(BOOK, "storyboard", "authored-1.json"), JSON.stringify(authored));
  let r = run([path.join(__dirname, "storyboard.js"), "merge", `--slug=${SLUG}`, "--write", `--root=${tmp}`]);
  const art = read(path.join(BOOK, "art.json"));
  t("merge --write writes art.json with shotScale", !!art && JSON.stringify(art).includes('"shotScale":"closeUp"'), (r.stdout || r.stderr || "").slice(-600));
  r = run([...base, `--callouts=${path.join(BOOK, "art.json")}`, `--out=${path.join(tmp, "config.json")}`]);
  const cfg = read(path.join(tmp, "config.json"));
  t("plan: config written", !!cfg, (r.stderr || r.stdout || "").slice(-500));
  if (cfg) {
    const sc = (i) => cfg.scenes[i] || {};
    t("a figure scene with an authored shotScale is FRAMED by it (scene.shot)", sc(iClose).shot === "closeUp" && sc(iClose).shotScale === "closeUp", `${sc(iClose).shot}/${sc(iClose).shotScale}`);
    t("cinema-metrics counts what is drawn", CM.shotOf(sc(iClose)) === "closeUp");
    t("the lock seals that shot (a later engine cannot reframe it)", ((sc(iClose)._authorship || {}).lock || {}).shot === "closeUp", JSON.stringify((sc(iClose)._authorship || {}).lock));
    t("an authored shotOverride still wins over shotScale", sc(iOver).shot === "wide", sc(iOver).shot);
    const Li = (sc(iIcon)._authorship || {}).lock || {};
    t("an icon beat (no authored cast) keeps its own framing; its shot is not sealed", sc(iIcon).shot !== "medium" && !("shot" in Li), `${sc(iIcon).shot} ${JSON.stringify(Li)}`);
    t("a beat without shotScale keeps the director's shot (unchanged behaviour)", typeof sc(iPlain).shot === "string" && !sc(iPlain).shotScale);
    t("no drift on the freshly planned beats", [iClose, iOver, iIcon].every((i) => stagingDrift(sc(i)).length === 0), JSON.stringify([iClose, iOver, iIcon].map((i) => stagingDrift(sc(i)))));
  }
} finally {
  if (!process.env.KEEP_FIXTURE) fs.rmSync(tmp, { recursive: true, force: true }); else console.log("fixture kept: " + tmp);
  if (fs.existsSync(path.join(REPO, "books", SLUG))) fs.rmSync(path.join(REPO, "books", SLUG), { recursive: true, force: true });
}
console.log(failed ? `\n${failed} FAILED` : "\nall figure-shotscale checks passed");
process.exit(failed ? 1 : 0);
