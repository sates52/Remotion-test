#!/usr/bin/env node
"use strict";
// narration-fidelity (2026-12-24, ninth-house: NotebookLM's nurse "Jean Gatdulla" shipped). Seconds-long.
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const F = require("./lib/narration-fidelity");

let n = 0;
const t = (name, fn) => { fn(); n++; console.log(`ok ${n} - ${name}`); };

const vtt = (lines) => "WEBVTT\n\n" + lines.map((l, k) => `${k + 1}\n00:${String(Math.floor(k * 3 / 60)).padStart(2, "0")}:${String((k * 3) % 60).padStart(2, "0")}.000 --> 00:00:59.000\n${l}\n`).join("\n");
const BRIEF = "PEOPLE: Alex Stern, Darlington, Dean Sandow, Pamela Dawes, Tara Hutchins. Places: Grove Street Cemetery, Il Bastone, Yale.";

const V = vtt([
  "Picture Alex Stern standing at Grove",
  "Street Cemetery in the cold. Right.",
  "Look at nurse Jean Gatdulla. The nurse",
  "says Tara was there. So Darlington",
  "and Sandow walk in. Exactly. And Daws",
  "is waiting. Then Daws leaves the room.",
]);

t("an invented name is NOT IN SOURCE, with its timestamp; known names and sentence openers are not reported", () => {
  const r = F.check({ vtt: V, known: BRIEF });
  const nis = r.unknown.filter((u) => u.kind === "not-in-source").map((u) => u.name);
  assert.deepStrictEqual(nis, ["Jean Gatdulla"]);
  const g = r.unknown.find((u) => u.name === "Jean Gatdulla");
  assert.strictEqual(g.first, "0:06");
  for (const w of ["Picture", "Right", "Look", "Exactly", "Then", "Grove", "Street", "Cemetery", "Alex", "Darlington", "Sandow", "Tara"]) {
    assert.ok(!r.unknown.some((u) => u.name.split(/[ (]/)[0] === w), w);
  }
});

t("a near spelling of a known name is an ASR guess, counted", () => {
  const r = F.check({ vtt: V, known: BRIEF });
  const d = r.unknown.find((u) => u.name === "Daws");
  assert.ok(d && d.kind === "asr?" && d.nearest === "Dawes" && d.count === 2, JSON.stringify(d));
});

t("a multi-word name is an ASR guess only when every word is near ('Jean' ≈ 'Dean' is not enough)", () => {
  const r = F.check({ vtt: V, known: BRIEF });
  assert.strictEqual(r.unknown.find((u) => u.name === "Jean Gatdulla").kind, "not-in-source");
});

t("a name split across two cues is one name", () => {
  const r = F.check({ vtt: vtt(["She meets Colin", "Kotri at the tomb."]), known: BRIEF });
  assert.deepStrictEqual(r.unknown.map((u) => u.name), ["Colin Kotri"]);
});

t("a word the narration also says in lower case is not a name", () => {
  const r = F.check({ vtt: vtt(["the Bridge was old.", "a bridge in the rain"]), known: BRIEF });
  assert.deepStrictEqual(r.unknown, []);
});

t("report lines: invented names first, ASR guesses after, the names-only limit stated; nothing when clean", () => {
  const lines = F.reportLines(F.check({ vtt: V, known: BRIEF }), { slug: "demo" });
  assert.ok(lines[0].startsWith("⚠ narration-fidelity: 1 name(s)"));
  assert.ok(lines.some((l) => l.includes('"Jean Gatdulla" ×1')));
  assert.ok(lines.some((l) => l.includes("ASR spellings?") && l.includes("Dawes")));
  assert.ok(lines[lines.length - 1].includes("Names only"));
  assert.deepStrictEqual(F.reportLines(F.check({ vtt: vtt(["Alex Stern and Darlington."]), known: BRIEF })), []);
});

t("storyboard.js prep runs it and writes narration-fidelity.json", () => {
  const src = fs.readFileSync(path.join(__dirname, "storyboard.js"), "utf8");
  assert.ok(src.includes('require("./lib/narration-fidelity")') && src.includes('"narration-fidelity.json"'));
});

console.log(`\n${n} passed`);
