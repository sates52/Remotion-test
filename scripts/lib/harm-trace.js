"use strict";
/**
 * Trace & absence grammar for harm books (2026-12-24, ninth-house post-mortem).
 *
 * A book that never draws the deed (engineProfile.minorHarm, or violence "central" / "some") kept falling back to
 * "the face and the callout carry it". Measured on ninth-house (published 2026-12-24): all 67 firewall REVIEWs sat on
 * 44 legacy figure beats (IDLE_ACTOR_WALLPAPER 20, absence unmet 17, MISSING_STRUCTURAL_EQUIVALENCE 15), mute
 * TEXT_ONLY 9/30, ADDS exactly at the 60 % target. The deed is never drawn; what it LEFT can be: the aftermath
 * object, the emptied place, the thing held. This module holds the pure checks; scripts/storyboard.js prints the
 * rule (rules.md) and applies them at merge.
 */
const { hasAny10xDevice } = require("./antidote-10x-keys");
const { MINOR_HARM_MAX_FLUX, beatAllowedForMinorHarmFlux, validateMinorHarmSafePrompt } = require("./build-10x-prompts");

const NO_TRACE_RE = /^\s*no trace\s*:/i;
const FACE_ACTIONS = new Set(["idle", "talk", "slump", "think"]);

function profileOf(book) {
  return (book && (book.engineProfile || book.profile)) || {};
}
function isMinorHarmBook(book) {
  return Boolean(book && (book.minorHarm === true || profileOf(book).minorHarm === true));
}
/** A book whose deed is never drawn: minorHarm, or a violent adult book. */
function isHarmTraceBook(book) {
  const v = String(profileOf(book).violence || "");
  return isMinorHarmBook(book) || v === "central" || v === "some";
}

/** Something on the beat a muted viewer can look at besides a face and words. */
function hasVisualCarrier(a) {
  return Boolean(a.concept || a.holds || a.told || a.diagram || a.bgImage || hasAny10xDevice(a));
}

/**
 * The dodge merge refuses on a harm book: a `noVisual` beat staged as face + callout (or callout alone) with nothing
 * to see. Escape: a noVisual that starts "no trace:" — the author states that not even the aftermath may be shown.
 */
function traceDodge(a) {
  if (!a || typeof a !== "object") return false;
  if (typeof a.noVisual !== "string" || !a.noVisual.trim()) return false;
  if (NO_TRACE_RE.test(a.noVisual)) return false;
  return !hasVisualCarrier(a);
}
function isNoTrace(a) {
  return Boolean(a && typeof a.noVisual === "string" && NO_TRACE_RE.test(a.noVisual));
}

/** Advisory: a lone face (idle / talk / slump / think, or no action) with nothing in frame — the IDLE_ACTOR_WALLPAPER shape. */
function soloFaceBeat(a) {
  if (!a || typeof a !== "object" || !Array.isArray(a.cast) || a.cast.length !== 1) return false;
  if (hasVisualCarrier(a)) return false;
  return !a.action || FACE_ACTIONS.has(a.action);
}

const TRACE_ROUTES = [
  "TRACE: the aftermath object as an own drawing (add it to motifs.json, unlimited, blind-named on own-icons-sheet) in `concept` — `cast: []` puts the object alone in frame, with a cast member it stands beside the face",
  "ABSENCE: the place emptied — `cast: []`, the place's `set`, `concept` = what was left behind (an empty chair, a dropped bag, a closed door); the callout may `strike` the phrase the narration takes back",
  "HELD: the person holds what remains (`action: \"hold\"`, `holds`)",
  "TOLD: a told stage built around the object or the empty place",
];

function dodgeMessage(book) {
  const flux = isMinorHarmBook(book)
    ? `; or up to ${MINOR_HARM_MAX_FLUX} Flux place / object pictures (no person, mode "scene") on hookPoster / annotatedScene / editorialSpread / evidenceBoard / upClose`
    : "; or a Flux picture of the place after / the object (never the deed)";
  return `noVisual staged as face + callout: nothing a muted viewer can read (ninth-house: every firewall REVIEW sat on these). The deed is never drawn, but what it left is — ${TRACE_ROUTES.map((r) => r.split(":")[0]).join(" / ")} (rules.md "Trace and absence")${flux}. If not even the aftermath may be shown, start noVisual with "no trace:" and say why`;
}

/** rules.md section for a harm book ("" otherwise). */
function traceRule(book) {
  if (!isHarmTraceBook(book)) return "";
  const mh = isMinorHarmBook(book);
  return `## Trace and absence — this book never draws the deed
The ${mh ? "harm" : "violence"} itself is never staged. Do NOT fall back to "the face and the callout carry it":
measured on ninth-house (2026-12-24), every one of 67 firewall REVIEWs sat on face + callout beats, and the
muted viewer read only the words. Show what the deed LEFT instead:
${TRACE_ROUTES.map((r) => `- ${r}`).join("\n")}
${mh ? `- FLUX (≤ ${MINOR_HARM_MAX_FLUX} for the whole book): an uninhabited place or a still-life object, \`mode: "scene"\`, only on hookPoster / annotatedScene / editorialSpread / evidenceBoard / upClose, never with cast — no person, body, child, weapon, blood or bed in the prompt (merge checks it)\n` : ""}The object must not show the body${mh ? " or the child" : ""}: the bagged evidence, not the hands; the bat on the floor, not the blow;
the empty bed-frame${mh ? " is NOT allowed (no bed on this book) — the empty chair or the closed door is" : ", not the person in it"}.
Merge refuses a \`noVisual\` beat with nothing to see (face + callout, or callout alone). If even the aftermath must
not be shown, start \`noVisual\` with "no trace:" and say why — those beats are counted in the merge report.
A face alone stays right only when the sentence IS a reaction; merge lists lone idle faces as a warning.

`;
}

/**
 * minorHarm Flux requests at merge (the merge used to refuse ANY assetRequest on a minorHarm book, while the rules
 * allow 25 place / object pictures). Returns the problems of this beat; `seen` (a Set of ids) carries the book count.
 */
function minorHarmAssetProblems(a, seen) {
  const out = [];
  for (const req of a.assetRequests || []) {
    if (!req || !req.id || !req.prompt) continue; // the generic check names it
    const id = String(req.id).trim();
    if (!beatAllowedForMinorHarmFlux(a, req)) {
      out.push(`assetRequests "${id}": a minorHarm Flux picture is a place / object only — mode "scene", on hookPoster / annotatedScene / editorialSpread / evidenceBoard / upClose, with no cast / told / characters`);
      continue;
    }
    const chk = validateMinorHarmSafePrompt(req.prompt, req);
    if (!chk.ok) { out.push(`assetRequests "${id}": ${chk.reasons.join("; ")}`); continue; }
    if (!seen.has(id)) {
      seen.add(id);
      if (seen.size > MINOR_HARM_MAX_FLUX) out.push(`assetRequests "${id}": the book's ${seen.size}th Flux picture — a minorHarm book has at most ${MINOR_HARM_MAX_FLUX}; reuse an earlier id or draw it as an own icon`);
    }
  }
  return out;
}

module.exports = { isHarmTraceBook, isMinorHarmBook, traceDodge, isNoTrace, soloFaceBeat, dodgeMessage, traceRule, minorHarmAssetProblems, TRACE_ROUTES, NO_TRACE_RE, MINOR_HARM_MAX_FLUX };
