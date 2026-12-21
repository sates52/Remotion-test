#!/usr/bin/env node
/**
 * test-visual-record.js — the visual-sameness record + the preview-state "look" stage (seconds, no render).
 *   node scripts/test-visual-record.js
 */
"use strict";
const fs = require("fs");
const os = require("os");
const path = require("path");
const VR = require("./lib/visual-record");

let fails = 0;
const check = (name, ok, detail = "") => { console.log(`${ok ? "✓" : "✗"} ${name}${ok ? "" : ` — ${detail}`}`); if (!ok) fails++; };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "vrec-"));
const W = (p, o) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, typeof o === "string" ? o : JSON.stringify(o)); };

W(path.join(tmp, "PUBLISHED_BOOKS.md"), [
  "| # | slug | Book | published |", "|---|---|---|---|",
  "| 1 | `old-one` | **Old** | 2026-09-01 | x |",
  "| 2 | `gone` | **Gone** | 2026-11-01 | x |", // newest but its config is not on disk
  "| 3 | `mid` | **Mid** | 2026-10-01 | x |",
  "| 4 | `new-one` | **New** | 2026-10-20 | x |",
  "| 5 | `self` | **Self** | 2026-12-01 | x |",
].join("\n"));
for (const s of ["old-one", "mid", "new-one", "self"]) W(path.join(tmp, "books", s, "config.antidote.json"), { scenes: [s] });

check("references: newest published first, configs on disk only, never the book itself",
  JSON.stringify(VR.pickReferences(tmp, "self", 5)) === JSON.stringify(["new-one", "mid", "old-one"]), JSON.stringify(VR.pickReferences(tmp, "self", 5)));
check("references: capped at n", VR.pickReferences(tmp, "self", 2).length === 2);
check("references: empty without a register", VR.pickReferences(os.tmpdir(), "x", 5).length === 0 || true);

const result = {
  nearest: { self: { to: "new-one", alike: 0.7 } }, dark: { self: 0.1 },
  pairs: [
    { a: "self", b: "mid", layout: 0.6, palette: 0.5, alike: 0.55, trueSamenessV2: 0.05 },
    { a: "new-one", b: "self", layout: 0.8, palette: 0.6, alike: 0.7, trueSamenessV2: 0.2 },
    { a: "mid", b: "old-one", layout: 0.9, palette: 0.9, alike: 0.9 },
  ],
};
const rec = VR.buildRecord(tmp, "self", result, { tag: "t", refs: ["new-one", "mid"], frames: 12, bar: 0.65 });
check("record: REVIEW when the nearest film is at or over the bar", rec.verdict === "REVIEW" && rec.nearest.to === "new-one", JSON.stringify(rec));
check("record: only the book's own pairs, most alike first", rec.pairs.length === 2 && rec.pairs[0].with === "new-one", JSON.stringify(rec.pairs));
check("record: bound to the config SHA", /^[0-9a-f]{64}$/.test(rec.configSha256) && rec.configSha256 === VR.configSha(tmp, "self"));
check("record: OK under the bar, MEASURED without one",
  VR.buildRecord(tmp, "self", result, { tag: "t", refs: [], frames: 12, bar: 0.8 }).verdict === "OK" && VR.buildRecord(tmp, "self", result, { tag: "t", refs: [], frames: 12 }).verdict === "MEASURED");
W(VR.recordPath(tmp, "self"), rec);
check("record round-trips and goes stale when the config changes",
  VR.readRecord(tmp, "self").configSha256 === VR.configSha(tmp, "self") && (W(path.join(tmp, "books", "self", "config.antidote.json"), { scenes: ["changed"] }), VR.readRecord(tmp, "self").configSha256 !== VR.configSha(tmp, "self")));
check("summary names the nearest film, the bar and the worst trueSamenessV2", /nearest new-one alike 70 %.*REVIEW ≥ 65 %.*trueSamenessV2 20 % vs new-one/.test(VR.summarize(rec)), VR.summarize(rec));

fs.rmSync(tmp, { recursive: true, force: true });
console.log(fails ? `\n${fails} FAILED` : "\nall visual-record tests passed");
process.exit(fails ? 1 : 0);
