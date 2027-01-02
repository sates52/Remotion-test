/**
 * audio-grammar.js — every book SOUNDS its own way (2026-12-31, YPP "generic or repetitive content").
 *
 * The opening (opening-grammar.js), the body (narrative-form.js) and the graphic hand (book-skin.js) are already each
 * book's own; the voices were not: every film was the same two NotebookLM hosts at the same pace. The Audio Overview
 * dialog now takes a single narrator, a tone, a pace and music, so a book's AUDIO is a deterministic choice on four
 * axes, farthest from the last eight books, recorded in book.json (`audio`) and written into the prompt.
 *
 * SOLO only where the form survives one speaker: a trial, a duel, a practice run and a gallery of portraits ARE two
 * people opposing or swapping sides, and the "confession" opening is one host corrected by the other.
 * MUSIC only in modes the pipeline survives: speech starts at 0:00 (first-30s.js hook ≤ 10 s) and nothing plays under
 * speech (caption accuracy, -14 LUFS mastering, split-render joins).
 * The block is SHORT (≤ 260 characters, tested): the paste block has a 5000-character ceiling.
 * Pure and deterministic: no LLM, no clock (the caller passes the history). Tested by test-audio-grammar.js.
 */
const crypto = require("crypto");

const SOLO_FORMS = new Set(["journey", "case", "anatomy", "question"]);

const AXES = {
  hosts: { duo: "two contrasting hosts", solo: "one documentary narrator" },
  // timbre and tone are one choice, so they never clash
  voice: {
    investigative: { timbre: "low, measured", tone: "forensic, skeptical desk tone" },
    newsroom: { timbre: "crisp, mid-register", tone: "sharp, unsentimental desk tone" },
    literary: { timbre: "warm, close-mic", tone: "intimate, reflective literary essay" },
    urgent: { timbre: "focused, gritty", tone: "taut, high-stakes investigation" },
    wry: { timbre: "clear, dry", tone: "understated irony, no forced jokes" },
    clinical: { timbre: "calm, precise", tone: "clean, surgical explanation" },
  },
  pacing: {
    deliberate: "measured; a clean 1s breath after key reveals",
    brisk: "brisk, dense; crisp transitions, no dead air",
    dynamic: "slow on physical scenes, faster on objections",
    taut: "controlled suspense; short declarative lines",
  },
  music: {
    dry: "none; dry studio voice from 0:00",
    stings: "speech from 0:00; soft 2s sting between parts, silent under speech",
    pulse: "speech from 0:00; low 2s rhythmic pulse between parts, silent under speech",
  },
};
const KEYS = Object.keys(AXES);

const hash = (s) => parseInt(crypto.createHash("sha1").update(String(s)).digest("hex").slice(0, 8), 16);
const validAudio = (a) => !!a && KEYS.every((k) => Object.prototype.hasOwnProperty.call(AXES[k], a[k]));
/** what a listener notices first weighs most: the voice, then how many of them */
const distance = (a, b) => (a.voice !== b.voice ? 4 : 0) + (a.hosts !== b.hosts ? 3 : 0) + (a.pacing !== b.pacing ? 2 : 0) + (a.music !== b.music ? 1 : 0);

/** Every combination this form and opening allow (an unknown form gets the two hosts). */
function candidates({ form = null, opening = null } = {}) {
  const solo = SOLO_FORMS.has(form) && !(opening && opening.hook === "confession");
  const out = [];
  for (const hosts of solo ? ["duo", "solo"] : ["duo"]) for (const voice of Object.keys(AXES.voice))
    for (const pacing of Object.keys(AXES.pacing)) for (const music of Object.keys(AXES.music)) out.push({ hosts, voice, pacing, music });
  return out;
}

/**
 * pickAudio({ slug, form, opening, engine, recent }) → { hosts, voice, pacing, music }
 *   recent: the audio of the books before this one, newest first (up to 8 are used; newer ones weigh more).
 *   (`kind` may be passed like to the sibling grammars; the form already carries what it would decide.)
 * Never the newest book's voice or pace again, never two solo books in a row, never a full combination from the
 * window; the rest by the weighted distance, with a small lean to the single narrator on Vox documentaries; ties by
 * the slug. At least 45 duo combinations survive the first rules and the window removes at most 8, so one always does.
 */
function pickAudio({ slug, form = null, opening = null, engine = null, recent = [] } = {}) {
  const win = recent.filter(validAudio).slice(0, 8), last = win[0];
  let best = null;
  for (const c of candidates({ form, opening })) {
    if (last && (last.voice === c.voice || last.pacing === c.pacing || (last.hosts === "solo" && c.hosts === "solo"))) continue;
    if (win.some((r) => distance(r, c) === 0)) continue;
    const score = win.reduce((s, r, i) => s + distance(r, c) * (win.length - i), 0) + (c.hosts === "solo" && engine === "vox" ? 3 : 0);
    const tie = hash(`${slug}|${c.hosts}|${c.voice}|${c.pacing}|${c.music}`);
    if (!best || score > best.score || (score === best.score && tie > best.tie)) best = { ...c, score, tie };
  }
  return { hosts: best.hosts, voice: best.voice, pacing: best.pacing, music: best.music };
}

/**
 * Why an audio chosen by hand would sound like the books before it, or null. recent: newest first. The newest book's
 * voice, a second single narrator in a row, and a whole combination from the window are refused.
 */
function repeatConflict(a, recent = []) {
  const win = recent.filter(validAudio).slice(0, 8), last = win[0], name = (r) => KEYS.map((k) => r[k]).join("/");
  if (!last) return null;
  if (a.voice === last.voice) return `the newest book (${name(last)}) already has the "${a.voice}" voice`;
  if (a.hosts === "solo" && last.hosts === "solo") return `the newest book (${name(last)}) is a solo narrator too`;
  const same = win.findIndex((r) => distance(r, a) === 0);
  return same < 0 ? null : `the same four choices were used ${same + 1} books ago, inside the last ${win.length} (newest: ${name(last)})`;
}

/**
 * The book's room tone (MusicBed.tsx) for the film's meta, or null. OFF unless book.json `musicBed` names one (operator
 * 2026-12-01; the DNA's suggested bed is never read here). When NotebookLM was asked for music of its own, an opted-in
 * bed stays under the hook only, so two musics never run side by side; a mode written in book.json is kept.
 */
function resolveMusicBed(manifest) {
  const raw = manifest && manifest.musicBed;
  if (!(typeof raw === "string" && raw) && !(raw && typeof raw === "object" && raw.bed)) return null;
  const music = manifest.audio && manifest.audio.music;
  if (!music || music === "dry" || raw.mode) return raw;
  return typeof raw === "string" ? { bed: raw, mode: "hookOnly" } : { ...raw, mode: "hookOnly" };
}

/** "solo/investigative/deliberate/stings" → an audio choice (the agent's or the operator's), or null */
function parseAudio(s) {
  const parts = String(s || "").split(/[\/:,]/).map((x) => x.trim());
  if (parts.length !== KEYS.length) return null;
  const a = Object.fromEntries(KEYS.map((k, i) => [k, parts[i]]));
  return validAudio(a) ? a : null;
}

const voiceLine = (a) => {
  const v = AXES.voice[a.voice];
  return a.hosts === "solo" ? `one ${v.timbre} voice; ${v.tone}` : `two ${v.timbre} voices (one lower, one incisive); ${v.tone}`;
};
const describe = (a) => `${AXES.hosts[a.hosts]} · ${AXES.voice[a.voice].tone} · ${AXES.pacing[a.pacing]} · ${AXES.music[a.music]}`;

/** The AUDIO DIRECTION block of the NotebookLM prompt. */
function audioBlock(a) {
  if (!validAudio(a)) throw new Error(`unknown audio ${JSON.stringify(a)}`);
  return ["AUDIO DIRECTION:", `- VOICE & TONE: ${voiceLine(a)}`, `- PACE: ${AXES.pacing[a.pacing]}`, `- MUSIC: ${AXES.music[a.music]}`].join("\n");
}

module.exports = { SOLO_FORMS, AXES, candidates, distance, repeatConflict, pickAudio, resolveMusicBed, validAudio, parseAudio, describe, audioBlock };
