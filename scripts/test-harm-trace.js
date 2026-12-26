#!/usr/bin/env node
"use strict";
// Trace & absence grammar + minorHarm merge assetRequests (2026-12-24, ninth-house post-mortem). Seconds-long.
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const H = require("./lib/harm-trace");

let n = 0;
const t = (name, fn) => { fn(); n++; console.log(`ok ${n} - ${name}`); };

const MH = { engineProfile: { minorHarm: true, violence: "central" } };
const VIOL = { engineProfile: { minorHarm: false, violence: "some" } };
const CALM = { engineProfile: { minorHarm: false, violence: "none" } };

t("harm books: minorHarm or violence central/some", () => {
  assert.ok(H.isHarmTraceBook(MH));
  assert.ok(H.isHarmTraceBook(VIOL));
  assert.ok(H.isHarmTraceBook({ engineProfile: { violence: "central" } }));
  assert.ok(!H.isHarmTraceBook(CALM));
  assert.ok(!H.isHarmTraceBook({}));
  assert.ok(H.isMinorHarmBook({ minorHarm: true }));
  assert.ok(!H.isMinorHarmBook(VIOL));
});

// ninth-house beat 40 as authored
const b40 = { i: 40, concept: null, diagram: null, callout: { text: "Hands sealed in paper", style: "highlight" }, noVisual: "the bagged hands belong to the victim's body, which a minorHarm book never stages; Alex's face and the callout carry it", cast: ["alex"], expression: "sad", action: "idle" };

t("dodge: noVisual staged as face + callout is refused", () => {
  assert.ok(H.traceDodge(b40));
  assert.ok(H.traceDodge({ ...b40, cast: [] }), "callout alone is a dodge too");
  assert.ok(H.traceDodge({ ...b40, action: "talk" }));
});

t("dodge clears with something to see: trace / held / told / device / picture", () => {
  assert.ok(!H.traceDodge({ ...b40, concept: "paperBag" }), "own drawing of the aftermath object");
  assert.ok(!H.traceDodge({ ...b40, action: "hold", holds: "book" }));
  assert.ok(!H.traceDodge({ ...b40, told: { stage: {} } }));
  assert.ok(!H.traceDodge({ ...b40, cast: [], upClose: { image: "scenes/x/ld-phone.png" } }));
  assert.ok(!H.traceDodge({ ...b40, diagram: { type: "flow", labels: ["a", "b"] } }));
  assert.ok(!H.traceDodge({ ...b40, bgImage: "scenes/x/place.png" }));
});

t('dodge escape: noVisual starting "no trace:" is counted, not refused', () => {
  const nt = { ...b40, noVisual: "no trace: the act and every object of it belong to the child" };
  assert.ok(!H.traceDodge(nt));
  assert.ok(H.isNoTrace(nt));
  assert.ok(!H.isNoTrace(b40));
});

t("no noVisual = no dodge (a face can be the reaction)", () => {
  assert.ok(!H.traceDodge({ ...b40, noVisual: null }));
  assert.ok(!H.traceDodge({ ...b40, noVisual: "  " }));
});

t("lone idle face advisory", () => {
  assert.ok(H.soloFaceBeat({ cast: ["alex"], action: "idle" }));
  assert.ok(H.soloFaceBeat({ cast: ["alex"] }));
  assert.ok(H.soloFaceBeat({ cast: ["alex"], action: "slump" }));
  assert.ok(!H.soloFaceBeat({ cast: ["alex"], action: "point" }), "a deed is not a lone face");
  assert.ok(!H.soloFaceBeat({ cast: ["alex", "darlington"], action: "talk" }), "two people: a relationship");
  assert.ok(!H.soloFaceBeat({ cast: ["alex"], action: "idle", concept: "bat" }));
  assert.ok(!H.soloFaceBeat({ cast: [], concept: "bat" }));
});

t("rules.md section only on harm books, names the routes and the escape", () => {
  assert.strictEqual(H.traceRule(CALM), "");
  const r = H.traceRule(MH);
  for (const w of ["Trace and absence", "TRACE", "ABSENCE", "HELD", "TOLD", "FLUX", "no trace:", "motifs.json", "≤ 25"]) assert.ok(r.includes(w), w);
  const v = H.traceRule(VIOL);
  assert.ok(v.includes("TRACE") && !v.includes("FLUX ("), "a non-minorHarm book has no Flux cap line");
  assert.ok(H.dodgeMessage(MH).includes("25 Flux") && H.dodgeMessage(MH).includes("no trace:"));
});

const placeReq = (id, extra = {}) => ({ id, prompt: "an empty stone archway at dusk, ivy on the walls", mode: "scene", ...extra });
const placeBeat = (id, extra = {}) => ({ cast: [], annotatedScene: { image: `scenes/x/${id}.png` }, assetRequests: [placeReq(id)], ...extra });

t("minorHarm merge: a place / object picture on an allowed device passes", () => {
  const seen = new Set();
  assert.deepStrictEqual(H.minorHarmAssetProblems(placeBeat("arch"), seen), []);
  assert.strictEqual(seen.size, 1);
});

t("minorHarm merge: cast, cutout, wrong device, person / harm / photo words are refused", () => {
  const seen = new Set();
  assert.strictEqual(H.minorHarmAssetProblems(placeBeat("a", { cast: ["alex"] }), seen).length, 1);
  assert.strictEqual(H.minorHarmAssetProblems({ cast: [], annotatedScene: {}, assetRequests: [placeReq("b", { mode: "cutout" })] }, seen).length, 1);
  assert.strictEqual(H.minorHarmAssetProblems({ cast: [], comicStrip: {}, assetRequests: [placeReq("c")] }, seen).length, 1);
  assert.strictEqual(H.minorHarmAssetProblems({ cast: [], told: {}, upClose: {}, assetRequests: [placeReq("d")] }, seen).length, 1);
  for (const bad of ["a girl standing by the archway", "a bloody archway", "a photorealistic archway", "an empty bed in a room"]) {
    const p = H.minorHarmAssetProblems({ cast: [], upClose: {}, assetRequests: [{ id: "e", prompt: bad, mode: "scene" }] }, seen);
    assert.strictEqual(p.length, 1, bad);
  }
  assert.strictEqual(seen.size, 0, "refused requests do not count toward the cap");
});

t("minorHarm merge: at most 25 distinct pictures per book, reuse of an id is free", () => {
  const seen = new Set();
  for (let k = 0; k < 25; k++) assert.deepStrictEqual(H.minorHarmAssetProblems(placeBeat(`p${k}`), seen), []);
  assert.deepStrictEqual(H.minorHarmAssetProblems(placeBeat("p3"), seen), [], "same id again");
  const over = H.minorHarmAssetProblems(placeBeat("p25"), seen);
  assert.strictEqual(over.length, 1);
  assert.ok(/26th.*at most 25/.test(over[0]), over[0]);
});

t("storyboard.js wiring: the blanket minorHarm refusal is gone, trace checks are applied", () => {
  const src = fs.readFileSync(path.join(__dirname, "storyboard.js"), "utf8");
  assert.ok(!src.includes('"minorHarm: true forbids Flux assetRequests"'));
  assert.ok(src.includes("HARM_TRACE.minorHarmAssetProblems(a, mhFluxIds)"));
  assert.ok(src.includes("HARM_TRACE.traceDodge(a)"));
  assert.ok(src.includes("${MINOR_RULE}${TRACE_RULE}## The icon test"));
  assert.ok(!src.includes("When in doubt: concept null + a callout"), "the old fallback that taught face + callout");
});

console.log(`\n${n} passed`);
