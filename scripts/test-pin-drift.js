#!/usr/bin/env node
"use strict";
/**
 * test-pin-drift.js — a pinned book hears, at its own steps, which origin commits touch ITS engine and the exact
 * upgrade command (2026-12-07, north-woods: 10 commits behind at every step, the generic line ignored, the Vox stills
 * crash origin had fixed found only at mute-test prep). Report only — nothing moves a pin.
 */
const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const P = require("./lib/pin-drift");

const results = [];
function test(name, fn) {
  try { fn(); results.push(true); console.log(`  PASS  ${name}`); }
  catch (e) { results.push(false); console.log(`  FAIL  ${name}\n        ${e && e.stack ? e.stack.split("\n").slice(0, 3).join("\n        ") : e}`); }
}

console.log("\npin-drift — the commits that matter for this book, and the command\n");

const NW = [ // north-woods' real range a658076b..0523a645 (subjects shortened)
  { sha: "0523a645", subject: "Vox cinema beats …; Vox cloud stills no longer crash on a silent still", files: ["scripts/lib/vox-cinema.js", "scripts/plan-vox.js", "scripts/storyboard.js", "src/engines/vox/index.tsx", "scripts/test-vox-cinema.js"] },
  { sha: "3df70cda", subject: "P1-4: explains-lint", files: ["scripts/lib/explains-lint.js", "scripts/test-antidote-phase6c-explains.js"] },
  { sha: "2456d179", subject: "Antidote: phone legibility", files: ["src/engines/antidote/legibility.ts", "src/engines/antidote/components/textFit.ts", "scripts/test-mobile-legibility.js"] },
  { sha: "668245e9", subject: "regression.yml: esbuild", files: [".github/workflows/regression.yml"] },
  { sha: "635d6870", subject: "youtube-sync-vtt.js", files: ["scripts/youtube-sync-vtt.js", "scripts/render-deliver.js"] },
];

test("parseLog reads `git log --format=%x01%h %s --name-only`", () => {
  const t = "\u0001abc1234 Fix a thing\n\nscripts/a.js\nsrc/b.tsx\n\u0001def5678 Docs\n\nREADME.md\n";
  assert.deepStrictEqual(P.parseLog(t), [{ sha: "abc1234", subject: "Fix a thing", files: ["scripts/a.js", "src/b.tsx"] }, { sha: "def5678", subject: "Docs", files: ["README.md"] }]);
});

test("north-woods (vox, not judged): the Vox engine commit is named, Antidote-only commits are not; before-preview open", () => {
  const r = P.classify({ commits: NW, engine: "vox", judged: false });
  const shas = r.relevant.map((c) => c.sha);
  assert.ok(shas.includes("0523a645"), "the stills fix reaches a Vox book");
  assert.ok(!shas.includes("2456d179"), "Antidote-only engine files are not this book's");
  assert.ok(!shas.includes("668245e9"), "CI only is not engine code");
  assert.strictEqual(r.kind, "before-preview");
  assert.ok(r.featureFiles.includes("src/engines/vox/index.tsx"));
  assert.deepStrictEqual(r.relevant.filter((c) => c.own).map((c) => c.sha), ["0523a645"], "only the Vox commit is named one by one; shared code is counted");
});

test("same range after a passed preview: feature — the pin stays, no command", () => {
  assert.strictEqual(P.classify({ commits: NW, engine: "vox", judged: true }).kind, "feature");
});

test("tools-only range: maintenance (open at any time); nothing relevant: null", () => {
  const tools = [{ sha: "a1", subject: "render fix", files: ["scripts/render-deliver.js", "scripts/lib/render-bundle.js"] }];
  assert.strictEqual(P.classify({ commits: tools, engine: "vox", judged: true }).kind, "maintenance");
  assert.strictEqual(P.classify({ commits: [{ sha: "b", subject: "docs", files: ["SKILL.md", "scripts/test-x.js"] }], engine: "vox" }).kind, null);
});

test("an Antidote book ignores Vox-only commits", () => {
  const r = P.classify({ commits: NW, engine: "antidote", judged: false });
  assert.ok(!r.relevant.some((c) => c.sha === "0523a645" && c.files.some((f) => /vox/i.test(f))), "vox files filtered");
  assert.ok(r.relevant.some((c) => c.sha === "2456d179"));
});

test("MAINTENANCE_FILES equals maintenance-upgrade.js's list (the guard and the tool agree)", () => {
  const src = fs.readFileSync(path.join(__dirname, "maintenance-upgrade.js"), "utf8");
  const m = /const MAINTENANCE_FILES = \[\r?\n([\s\S]*?)\r?\n\];/.exec(src);
  const theirs = eval("[" + m[1] + "]").map(String);
  assert.deepStrictEqual(P.MAINTENANCE_FILES.map(String), theirs);
});

test("production-guard prints it for a pinned book and records the kind", () => {
  const g = fs.readFileSync(path.join(__dirname, "lib", "production-guard.js"), "utf8");
  assert.ok(/require\("\.\/pin-drift"\)\.pinDrift\(\{ slug, root \}\)/.test(g));
  assert.ok(/record\.pinDrift = \{ kind: drift\.kind/.test(g));
});

test("end to end on a real git repo: pinned book behind origin → commit + exact command", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pindrift-"));
  const g = (...a) => execFileSync("git", a, { cwd: dir, stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
  const w = (f, s) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), s); };
  try {
    g("init", "-q"); g("config", "user.email", "t@t"); g("config", "user.name", "t");
    w("src/engines/vox/index.tsx", "a\n"); w("src/engines/antidote/x.ts", "a\n");
    g("add", "-A"); g("commit", "-qm", "base");
    const pin = g("rev-parse", "HEAD");
    w("src/engines/vox/index.tsx", "b\n"); g("add", "-A"); g("commit", "-qm", "Vox stills fix");
    w("src/engines/antidote/x.ts", "b\n"); g("add", "-A"); g("commit", "-qm", "Antidote only");
    const origin = g("rev-parse", "HEAD");
    g("update-ref", "refs/remotes/origin/god-mode", origin); g("checkout", "-q", pin);
    w("books/demo/production-base.json", JSON.stringify({ productionBase: pin }));
    w("books/demo/book.json", JSON.stringify({ engine: "vox" }));
    const r = P.pinDrift({ slug: "demo", root: dir });
    assert.ok(r && r.kind === "before-preview", JSON.stringify(r && r.kind));
    assert.deepStrictEqual(r.relevant.map((c) => c.subject), ["Vox stills fix"]);
    assert.ok(r.command.includes(`--from=${pin} --to=${origin} --before-preview`) && r.command.endsWith("--check"));
    assert.ok(r.lines.join("\n").includes("Ask the operator NOW"));
    w("books/demo/preview-ready.json", JSON.stringify({ ready: true }));
    const j = P.pinDrift({ slug: "demo", root: dir });
    assert.ok(j.kind === "feature" && j.command === null);
    assert.strictEqual(P.pinDrift({ slug: "nobook", root: dir }), null, "not a pinned book");
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

// 2026-12-24 gate-drift (ninth-house: the 10x QA gate failed; origin had fixed cinema-metrics.js; cinema was lowered instead)
test("scriptOfCommand + requireClosure map a gate command to the files that compute it", () => {
  assert.strictEqual(P.scriptOfCommand("node scripts/qa-antidote-10x.js --slug=x"), "scripts/qa-antidote-10x.js");
  assert.strictEqual(P.scriptOfCommand("npx remotion still X"), null);
  const c = P.requireClosure(path.join(__dirname, ".."), "scripts/qa-antidote-10x.js");
  assert.ok(c.includes("scripts/lib/cinema-metrics.js"), "the 10x QA gate reaches cinema-metrics");
});

test("gateDriftOf keeps only commits that touch the gate's files", () => {
  const r = P.gateDriftOf({ gateFiles: ["scripts/lib/cinema-metrics.js"], commits: [
    { sha: "c74f8ba2", subject: "cinema-metrics fix", files: ["scripts/lib/cinema-metrics.js", "AGENT_LOG.md"] },
    { sha: "aaaa0000", subject: "colab", files: ["scripts/antidote-v2-pilot/colab-flux.py"] }] });
  assert.deepStrictEqual(r.map((x) => [x.sha, x.files]), [["c74f8ba2", ["scripts/lib/cinema-metrics.js"]]]);
});

test("gateDrift on a real repo: names the upstream fix of the failed gate, silent when origin is merged", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "gate-drift-"));
  const g = (...a) => execFileSync("git", a, { cwd: dir, stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
  const w = (f, s) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), s); };
  try {
    g("init", "-q"); g("config", "user.email", "t@t"); g("config", "user.name", "t");
    w("scripts/gate.js", 'require("./lib/metric");\n'); w("scripts/lib/metric.js", "a\n"); w("scripts/other.js", "a\n"); w("scripts/still.js", "a\n");
    g("add", "-A"); g("commit", "-qm", "base");
    const pin = g("rev-parse", "HEAD");
    w("scripts/lib/metric.js", "b\n"); g("add", "-A"); g("commit", "-qm", "metric: counts the right thing");
    w("scripts/other.js", "b\n"); g("add", "-A"); g("commit", "-qm", "unrelated");
    const origin = g("rev-parse", "HEAD");
    g("update-ref", "refs/remotes/origin/god-mode", origin); g("checkout", "-q", pin);
    w("books/demo/production-base.json", JSON.stringify({ productionBase: pin }));
    w("books/demo/book.json", JSON.stringify({ engine: "antidote" }));
    const r = P.gateDrift({ slug: "demo", root: dir, cmd: "node scripts/gate.js --slug=demo", label: "QA" });
    assert.ok(r, "gate drift found");
    assert.deepStrictEqual(r.commits.map((c) => c.subject), ["metric: counts the right thing"]);
    assert.ok(r.lines[0].includes("scripts/gate.js") && r.lines.join("\n").includes("lower a setting"));
    assert.ok(r.command && r.command.includes("--before-preview"), "the upgrade check is offered before a judged picture");
    assert.strictEqual(P.gateDrift({ slug: "demo", root: dir, cmd: "node scripts/still.js" }), null, "a gate whose code did not change");
    g("checkout", "-q", origin);
    assert.strictEqual(P.gateDrift({ slug: "demo", root: dir, cmd: "node scripts/gate.js" }), null, "origin already in HEAD");
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test("make-book prints gate-drift when a step fails", () => {
  const src = fs.readFileSync(path.join(__dirname, "make-book.js"), "utf8");
  assert.ok(/ADIM BAŞARISIZ[\s\S]{0,400}gateDrift\(\{ slug: SLUG, root: ROOT, cmd, label \}\)/.test(src));
});

const failed = results.filter((r) => !r).length;
if (failed) { console.log(`\n${failed} of ${results.length} pin-drift tests FAILED.`); process.exit(1); }
console.log(`\nAll ${results.length} pin-drift tests passed.`);
