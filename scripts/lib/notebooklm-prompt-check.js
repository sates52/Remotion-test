/**
 * notebooklm-prompt-check.js — is a book's NotebookLM prompt FINISHED (Step 0 done), or still the scaffold?
 *
 * Why (2026-10-27, The Magician's Nephew): make-prompt.js writes a generic scaffold when no angle is authored and
 * exits 0, so "scaffold written" and "Step 0 done" looked the same. A prompt is finished when:
 *   - the paste block names the book and carries the fixed spine (DEPTH ENGINE, LENGTH, HARD RULES);
 *   - it is book-specific: the scaffold sentence is gone, and either an authored ANGLE (thesis + numbered beats) is
 *     present or the spine's generic COLD OPEN / SETUP / BEATS lines were rewritten with the book's own content;
 *   - it is English (the US channel) and the engine in its header is the engine in book.json.
 * Pure: checkNotebookPrompt(md, { title, engine, form, brief, audio }) → { ok, errors[], warnings[], chars }.
 */
/** The paste block: above the target --check warns; above the maximum a prompt of the 2027-01-02 block order is refused. */
const TARGET_PASTE_CHARS = 5000, MAX_PASTE_CHARS = 5400;
const GENERIC = {
  coldOpen: "open mid-thought on the single most provocative idea.",
  setup: "who/what the book puts in play (concrete names, stakes).",
  beats: "BEATS: 8 beats, each ONE specific claim from the book.",
};

function checkNotebookPrompt(md, { title = null, engine = null, form = null, brief = null, audio = null } = {}) {
  const errors = [], warnings = [];
  const text = String(md || "");
  const m = text.match(/```\r?\n([\s\S]*?)\r?\n```/);
  const block = m ? m[1] : "";
  if (!block) return { ok: false, errors: ["no paste block (```…```) in the prompt file"], warnings, chars: 0 };
  if (/one arguable thesis about how ".*" works as [^,\n]*, not a summary/i.test(block)) errors.push('the angle is still the scaffold sentence ("one arguable thesis about how … works as …") — write the book-specific thesis');
  // 2026-11-18: a prompt written in the book's own narrative FORM (lib/narrative-form.js) has no fixed spine to compare with
  const formed = block.includes("THE FORM OF THIS FILM");
  if (formed) {
    for (const k of ["HOW EACH", "SPEECH (", "LENGTH", "HARD RULES"]) if (!block.includes(k)) errors.push(`the prompt lost its ${k.replace(" (", "")} block — re-run make-prompt.js and keep it`);
    if (!/Thesis to prove:/i.test(block) || (block.match(/^\s*\d+\.\s+\S/gm) || []).length < 6) errors.push("the parts of THIS book are not written — a thesis and the numbered parts (exhibits / rounds / stations …), each with the book's own scene or evidence");
    const fh = text.match(/\*\*Form:\*\*\s*([a-z]+)/i);
    if (form && fh && fh[1].toLowerCase() !== String(form).toLowerCase()) errors.push(`the prompt is written as "${fh[1]}" but book.json says form "${form}" — re-run make-prompt.js (the on-screen part label follows book.json)`);
  }
  // the length instruction leads the block (a 17-minute recording came from a prompt that had it last and shortened)
  if (formed && block.includes("LENGTH (") && block.indexOf("LENGTH (") > 400) errors.push("LENGTH is not at the top of the paste block — re-run make-prompt.js on current code (the Customize box can cut a long prompt off, and the length instruction must not be what is lost)");
  const hasAngle = formed || (/Thesis to prove:/i.test(block) && (block.match(/^\s*\d+\.\s+\S/gm) || []).length >= 6 + 6); // angle beats + the spine's 6 steps
  // the beats line is generic at any length tier (8 / 10 / 12 beats)
  const generic = (g) => (g === GENERIC.beats ? /BEATS: (8|10|12) beats, each ONE specific claim from the book\./.test(block) : block.includes(g));
  const rewritten = Object.values(GENERIC).filter((g) => !generic(g)).length;
  if (!hasAngle && rewritten < 2) errors.push(`the structure is still generic (${3 - rewritten} of COLD OPEN / SETUP / BEATS unchanged) — name the book's opening image, its people and stakes, and its 8 concrete beats`);
  for (const k of formed ? [] : ["DEPTH ENGINE", "LENGTH", "HARD RULES"]) if (!block.includes(k)) errors.push(`the fixed spine lost its ${k} block`);
  // 2026-11-11 (channel analytics: half the viewers leave before 0:50; narration without a picture cannot be staged)
  for (const k of ["FIRST MINUTE", "PICTURE FIRST"]) if (!block.includes(k)) errors.push(`the spine has no ${k} block — re-run make-prompt.js on current code and keep it`);
  const want = engine && { vox: /photoreal scenes/, antidote: /becomes animation/ }[String(engine).toLowerCase()];
  if (want && block.includes("PICTURE FIRST") && !want.test(block)) errors.push(`PICTURE FIRST is not the ${engine} version — the audio is recorded for the engine that renders`);
  // the opening is the book's own (lib/opening-grammar.js): its three lines must still be there, never a stock intro
  if (block.includes("FIRST MINUTE") && !["- OPEN:", "- NAME IT:", "- PROMISE"].every((k) => block.includes(k))) errors.push("FIRST MINUTE lost its OPEN / NAME IT / PROMISE lines — they carry this book's own opening (re-run make-prompt.js and rewrite the lines in place, labels kept)");
  // 2026-12-31: the voices are the book's own too (lib/audio-grammar.js). A prompt written before that has no block and
  // no book.json audio, and is not asked for either.
  if (audio || block.includes("AUDIO DIRECTION")) {
    const lost = ["AUDIO DIRECTION:", "- VOICE & TONE:", "- PACE:", "- MUSIC:"].filter((k) => !block.includes(k));
    if (lost.length) errors.push(`the prompt lost its AUDIO DIRECTION (${lost.join(", ")}) — re-run make-prompt.js and keep the block`);
    const ah = (text.match(/\*\*Audio:\*\*\s*([a-z]+(?:\/[a-z]+){3})/i) || [])[1];
    const want = audio && [audio.hosts, audio.voice, audio.pacing, audio.music].join("/");
    if (want && ah && ah.toLowerCase() !== want) errors.push(`the prompt is written for audio "${ah}" but book.json says "${want}" — re-run make-prompt.js`);
    // "Host A" is matched with its capital: "the couple host a dinner" and "the party host" are the book's own words
    const leak = (audio ? audio.hosts === "solo" : /^solo\//i.test(ah || "")) && (block.match(/\b(?:two|both|one|other|second)\s+hosts?\b|\bthe\s+hosts\b|-\s*THE TWO HOSTS:/i) || block.match(/\b(?:[Hh]ost|HOST)\s+[AB12]\b/));
    if (leak) errors.push(`a single-narrator prompt still says "two hosts" or speaks of one of them ("${leak[0]}") — NotebookLM would record two; write it for THE NARRATOR`);
  }
  if (/audio\s?book/i.test(block)) warnings.push('the paste block says "audiobook" — the film is an analysis; viewers who search for the audiobook leave in seconds');
  if (title && !block.toLowerCase().includes(String(title).toLowerCase())) errors.push(`the paste block never names "${title}"`);
  if (/[ğĞşŞıİ]/.test(block)) errors.push("the paste block is not English (Turkish characters inside it) — the channel is US / English");
  const hdr = text.match(/\*\*Engine:\*\*\s*([a-z]+)/i);
  if (engine && hdr && hdr[1].toLowerCase() !== String(engine).toLowerCase()) errors.push(`the prompt was written for ${hdr[1]} but book.json says ${engine} — rewrite it for the engine that will render (the audio is recorded for it)`);
  if (!hdr) warnings.push("no **Engine:** in the header");
  // 2026-12-05 (North Woods): a person with their own scene in the source brief who is in NO part line is folded into another
  // person by the hosts. Warn (never block): the operator's recording is the only copy of the decision.
  if (formed && brief) {
    const PG = require("./portrait-grounding");
    const lines = block.split(String.fromCharCode(10)).filter((l) => /^s*d+./.test(l));
    const orphans = PG.orphanPeople(brief, lines);
    if (orphans.length) warnings.push(`people of the source brief with a scene of their own and no part line: ${orphans.map((o) => `${o.name} (${o.scenes} scene${o.scenes > 1 ? "s" : ""})`).join(", ")} — give each a part or name them inside one, so the hosts do not tell their story under another name`);
  }
  if (block.length < 1500) errors.push(`the paste block is ${block.length} chars — too thin to carry 8 developed beats`);
  if (block.length > TARGET_PASTE_CHARS) warnings.push(`the paste block is ${block.length} chars — NotebookLM's Customize box may cut it off`);
  // only prompts written in the truncation-safe order (FIRST MINUTE above THE FORM): the earlier ones were made without this limit
  const at = (k) => block.indexOf(k);
  const reorderedAudio = (audio || at("AUDIO DIRECTION") >= 0) && at("FIRST MINUTE") >= 0 && at("THE FORM OF THIS FILM") >= 0 && at("FIRST MINUTE") < at("THE FORM OF THIS FILM");
  if (reorderedAudio && block.length > MAX_PASTE_CHARS) errors.push(`the paste block is ${block.length} chars — over the ${MAX_PASTE_CHARS} limit by ${block.length - MAX_PASTE_CHARS}: shorten the numbered parts to one tight sentence each (never the fixed blocks)`);
  return { ok: !errors.length, errors, warnings, chars: block.length };
}

module.exports = { checkNotebookPrompt, GENERIC, TARGET_PASTE_CHARS, MAX_PASTE_CHARS };
