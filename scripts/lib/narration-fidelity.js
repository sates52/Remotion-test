"use strict";
/**
 * narration-fidelity.js — names the narration says that the book's own source does not know (2026-12-24, ninth-house).
 *
 * ninth-house shipped NotebookLM inventions in its audio: a nurse "Jean Gatdulla", Sandow in a wheelchair, Lance as
 * Tara's boyfriend, Sandow's confession. They were found at preview, when a re-record is expensive. This check runs at
 * storyboard prep — the first step after the audio arrives — and lists every proper name in the VTT that appears
 * nowhere in source-brief.md (the NotebookLM answer from the book itself), the story bible or names.json, with its
 * first timestamp. Close to a known name → probably an ASR spelling (names.json); otherwise → NOT IN SOURCE: the
 * operator decides (re-record, or keep: it is a name the brief did not list). Report only; it never blocks.
 * Limits: only NAMES. An invented event about a real character (the wheelchair, the confession) is not caught here.
 */

// capitalised words that are not names (sentence openers the narration capitalises mid-cue, titles, calendar words)
const STOP = new Set(("i i'm i've i'd i'll im ok okay yeah yes no right so and but or the a an oh well now then just " +
  "mr mrs ms dr dean detective professor doctor officer sir madam lady lord saint st god jesus christ " +
  "monday tuesday wednesday thursday friday saturday sunday january february march april may june july august " +
  "september october november december christmas easter halloween thanksgiving english american british french " +
  "latin spanish greek roman italian german america europe tv dna fbi cia ceo phd ad bc us usa uk " +
  "it's that's there's here's what's let's we you he she they it this that these those exactly absolutely " +
  "because when where why how if like think look picture imagine remember wait sure totally honestly").split(/\s+/));

function tsToSec(ts) {
  const m = String(ts).match(/(?:(\d+):)?(\d+):(\d+)[.,](\d+)/);
  return m ? (Number(m[1] || 0) * 3600 + Number(m[2]) * 60 + Number(m[3]) + Number(m[4]) / 1000) : 0;
}
function fmt(sec) {
  const s = Math.floor(sec), m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, "0")}`;
}

const { stripAsrNoise } = require("./vtt"); // "[Music]" is not a name the narration says

/** VTT → { text, at(offset) → seconds } — cues joined, so a name split across two cues is one name. */
function readVtt(raw) {
  const lines = String(raw || "").split(/\r?\n/);
  let text = "";
  const marks = []; // [offset, sec]
  let cur = null;
  for (const l of lines) {
    const t = l.match(/^\s*([\d:.,]+)\s*-->/);
    if (t) { cur = tsToSec(t[1]); continue; }
    if (!l.trim() || /^WEBVTT|^NOTE\b|^\d+$/.test(l.trim())) continue;
    const clean = stripAsrNoise(l.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();
    if (!clean) continue;
    if (cur != null) marks.push([text.length, cur]);
    text += clean + " ";
  }
  const at = (off) => { let s = 0; for (const [o, sec] of marks) { if (o > off) break; s = sec; } return s; };
  return { text, at };
}

function lev(a, b) {
  if (a === b) return 0;
  const m = a.length, n = b.length;
  if (!m || !n) return m || n;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}

const WORD = /[A-Za-z][A-Za-z'’-]*/g;
const norm = (w) => w.toLowerCase().replace(/[’]/g, "'").replace(/'s$/, "").replace(/'$/, "").replace(/-+$/, "");

/** The capitalised runs of the narration: [{ name, words, offset, initial }] */
function capitalRuns(text) {
  const out = [];
  let run = null;
  for (const m of text.matchAll(WORD)) {
    const w = m[0], off = m.index;
    const cap = /^[A-Z]/.test(w);
    const between = run ? text.slice(run.end, off) : "";
    if (cap && run && /^\s*(&\s*)?$/.test(between)) { run.words.push(w); run.end = off + w.length; continue; }
    if (run) { out.push(run); run = null; }
    if (cap) {
      const before = text.slice(Math.max(0, off - 3), off);
      run = { words: [w], offset: off, end: off + w.length, initial: off === 0 || /[.!?:"“”]\s*$/.test(before) };
    }
  }
  if (run) out.push(run);
  return out.map((r) => ({ ...r, name: r.words.join(" ") }));
}

/**
 * check({ vtt, known }) → { unknown: [{ name, count, first, firstSec, kind: "not-in-source"|"asr?", nearest, context }] }
 * known: the source text(s) — source-brief.md, story-bible.json, names.json values, the book's title / author.
 */
function check({ vtt, known = "" }) {
  const { text, at } = readVtt(vtt);
  const lowerSeen = new Set();
  for (const m of text.matchAll(WORD)) if (/^[a-z]/.test(m[0])) lowerSeen.add(norm(m[0]));
  const knownWords = new Set((String(known).match(WORD) || []).map(norm));
  const knownCaps = [...new Set((String(known).match(/\b[A-Z][a-z'’-]{2,}/g) || []).map(norm))];
  const byName = new Map();
  for (const r of capitalRuns(text)) {
    // a sentence opener alone is not a name; in a run, drop the opener ("Look at nurse Jean" → "Jean" is the run)
    const words = r.words.filter((w, k) => !(k === 0 && r.initial && (r.words.length === 1 || STOP.has(norm(w)) || lowerSeen.has(norm(w)))));
    const cand = words.filter((w) => { const n = norm(w); return n.length >= 3 && !STOP.has(n) && !lowerSeen.has(n); });
    if (!cand.length) continue;
    const missing = cand.filter((w) => !knownWords.has(norm(w)));
    if (!missing.length) continue;
    const key = missing.map(norm).join(" ");
    const e = byName.get(key) || { name: missing.join(" "), full: words.join(" "), count: 0, offset: r.offset };
    e.count++;
    byName.set(key, e);
  }
  const unknown = [];
  for (const e of byName.values()) {
    // an ASR guess only when EVERY missing word is close to a known name ("Jean Gatdulla": "Jean" ≈ "Dean" is not enough)
    const near = (tk) => {
      let hit = null, best = Infinity;
      for (const k of knownCaps) {
        if (Math.min(tk.length, k.length) <= 4 && tk[0] !== k[0]) continue; // short words: same first letter
        const d = lev(tk, k);
        if (d < best && d <= Math.max(1, Math.floor(Math.max(tk.length, k.length) / 4))) { best = d; hit = k; }
      }
      return hit;
    };
    const hits = e.name.split(" ").map(norm).map(near);
    const nearest = hits.every(Boolean) ? hits.join(" ") : null;
    const firstSec = at(e.offset);
    unknown.push({
      name: e.full !== e.name ? `${e.name} (in "${e.full}")` : e.name, count: e.count, firstSec, first: fmt(firstSec),
      kind: nearest ? "asr?" : "not-in-source", nearest: nearest ? nearest.replace(/\b./g, (c) => c.toUpperCase()) : null,
      context: text.slice(Math.max(0, e.offset - 50), e.offset + 60).trim(),
    });
  }
  unknown.sort((a, b) => (a.kind === b.kind ? b.count - a.count || a.firstSec - b.firstSec : a.kind === "not-in-source" ? -1 : 1));
  return { unknown };
}

/** The prep lines (empty when nothing is unknown). */
function reportLines(res, { slug = "<slug>", max = 12 } = {}) {
  const nis = res.unknown.filter((u) => u.kind === "not-in-source");
  const asr = res.unknown.filter((u) => u.kind === "asr?");
  const out = [];
  if (nis.length) {
    out.push(`⚠ narration-fidelity: ${nis.length} name(s) the narration says are not in source-brief.md / the story bible — invented by NotebookLM (ninth-house: nurse "Jean Gatdulla") or garbled past an ASR guess (fix those in names.json). Check each against the book NOW, before authoring; a re-record is the operator's decision and cheapest today:`);
    for (const u of nis.slice(0, max)) out.push(`     ${u.first}  "${u.name}" ×${u.count}  …${u.context}…`);
    if (nis.length > max) out.push(`     … ${nis.length - max} more — books/${slug}/narration-fidelity.json`);
  }
  if (asr.length) out.push(`   ASR spellings? ${asr.slice(0, 8).map((u) => `"${u.name}" ≈ ${u.nearest} (${u.first})`).join(", ")} — names.json + fix-vtt-names.js`);
  if (out.length) out.push("   Names only: an invented EVENT about a real character (a wheelchair, a confession) is not caught here — read the narration against the brief's STRUCTURE.");
  return out;
}

module.exports = { check, reportLines, readVtt, capitalRuns, lev };
