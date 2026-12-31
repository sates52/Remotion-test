#!/usr/bin/env node
/** test-audio-grammar.js — every book SOUNDS its own way: the audio choice, a solo prompt without a trace of two hosts, and [Music] kept out of the captions. No network, no render. */
const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawnSync } = require("child_process");
const A = require("./lib/audio-grammar");
const F = require("./lib/narrative-form");
const O = require("./lib/opening-grammar");
const { checkNotebookPrompt } = require("./lib/notebooklm-prompt-check");
const { validateUploadVtt } = require("./lib/vtt-validate");

const ROOT = path.join(__dirname, "..");
let n = 0;
const t = (name, fn) => { fn(); n++; console.log(`ok  ${name}`); };
const key = (a) => [a.hosts, a.voice, a.pacing, a.music].join("/");
const TWO_PEOPLE = /\bhosts\b|\bhost\b|two of you|conversation/i;

t("deterministic for a book; explicit choices parse strictly", () => {
  const q = { slug: "book-a", form: "case", opening: { hook: "scene" }, engine: "vox", recent: [] };
  assert.deepStrictEqual(A.pickAudio(q), A.pickAudio(q));
  assert.ok(A.validAudio(A.pickAudio(q)));
  assert.deepStrictEqual(A.parseAudio("solo/investigative/deliberate/stings"), { hosts: "solo", voice: "investigative", pacing: "deliberate", music: "stings" });
  for (const bad of ["", "solo/investigative/deliberate", "solo/investigative/deliberate/stings/x", "trio/wry/taut/dry", "duo/constructor/taut/dry", true, null]) assert.strictEqual(A.parseAudio(bad), null, String(bad));
  assert.ok(!A.validAudio(null) && !A.validAudio({ hosts: "duo" }) && !A.validAudio("a.mp3"));
  assert.throws(() => A.audioBlock({ hosts: "duo" }));
});

t("solo only on the forms one speaker can carry, never with the confession opening; both libraries agree on which", () => {
  for (const form of [...Object.keys(F.FORMS), null, "nope"]) for (const hook of [...Object.keys(O.HOOKS), null]) {
    const solo = A.candidates({ form, opening: hook && { hook } }).some((c) => c.hosts === "solo");
    assert.strictEqual(solo, A.SOLO_FORMS.has(form) && hook !== "confession", `${form}/${hook}`);
  }
  for (const k of Object.keys(F.FORMS)) assert.strictEqual(!!F.FORMS[k].soloHosts, A.SOLO_FORMS.has(k), k);
});

t("60 books in a row: no voice, pace or solo twice running, no combination again within 8, everything used", () => {
  for (const kind of ["fiction", "nonfiction"]) {
    const made = [];
    for (let i = 0; i < 60; i++) {
      const slug = `${kind}-${i}`, engine = i % 3 ? "antidote" : "vox", back = [...made].reverse();
      const form = F.pickForm({ slug, kind, recent: back.map((m) => m.form) });
      const opening = O.pickOpening({ slug, kind, recent: back.map((m) => m.opening) });
      const audio = A.pickAudio({ slug, kind, form, opening, engine, recent: back.map((m) => m.audio) }), last = back[0] && back[0].audio;
      if (last) {
        assert.notStrictEqual(audio.voice, last.voice, `book ${i}: the voice of the book before`);
        assert.notStrictEqual(audio.pacing, last.pacing, `book ${i}: the pace of the book before`);
        assert.ok(!(audio.hosts === "solo" && last.hosts === "solo"), `book ${i}: two solo books in a row`);
      }
      for (const r of back.slice(0, 8)) assert.ok(A.distance(r.audio, audio) > 0, `book ${i} repeats a recent combination`);
      if (audio.hosts === "solo") assert.ok(A.SOLO_FORMS.has(form) && opening.hook !== "confession", `book ${i}: solo on ${form}/${opening.hook}`);
      made.push({ form, opening, audio });
    }
    for (const axis of Object.keys(A.AXES)) assert.strictEqual(new Set(made.map((m) => m.audio[axis])).size, Object.keys(A.AXES[axis]).length, `${kind}: every ${axis} is used`);
    const solo = made.filter((m) => m.audio.hosts === "solo").length;
    assert.ok(solo >= 6, `${kind}: the single narrator is really used (${solo}/60)`);
    console.log(`      ${kind}: solo ${solo}/60`);
  }
});

t("the prompt block: three lines, at most 260 characters in every combination", () => {
  let max = 0;
  for (const c of A.candidates({ form: "case" })) {
    const b = A.audioBlock(c);
    assert.ok(b.startsWith("AUDIO DIRECTION:\n- VOICE & TONE: ") && b.includes("\n- PACE: ") && b.includes("\n- MUSIC: "));
    assert.ok(b.length <= 260, `${key(c)}: ${b.length}`);
    if (c.hosts === "solo") assert.ok(!TWO_PEOPLE.test(b) && !/\btwo\b/.test(b));
    if (c.music !== "dry") assert.ok(b.includes("between parts, silent under speech"), "music never covers the spoken part name (the on-screen labels are read from it)");
    max = Math.max(max, b.length);
  }
  console.log(`      longest block: ${max}`);
});

t("solo wording has no second speaker in it; the default wording is untouched", () => {
  for (const k of Object.keys(F.FORMS)) {
    assert.strictEqual(F.formBlock(k, { beats: 10, hosts: "duo" }), F.formBlock(k, { beats: 10 }));
    if (!A.SOLO_FORMS.has(k)) { assert.throws(() => F.formBlock(k, { beats: 10, hosts: "solo" }), /solo/); continue; }
    const b = F.formBlock(k, { beats: 12, hosts: "solo" });
    assert.ok(b.includes("- THE NARRATOR: ") && !TWO_PEOPLE.test(b), `${k}: ${(b.match(TWO_PEOPLE) || [])[0]}`);
    assert.strictEqual((b.match(/^[a-e]\) /gm) || []).length, 5);
    assert.ok(b.length < 2300, `${k}: ${b.length}`);
  }
  for (const o of O.candidates()) {
    assert.strictEqual(O.openingBlock(o, { hosts: "duo" }), O.openingBlock(o));
    assert.ok(!TWO_PEOPLE.test(O.openingBlock(o, { hosts: "solo" })), JSON.stringify(o));
  }
  assert.ok(O.openingBlock({ hook: "confession", naming: "early", promise: "map" }, { hosts: "solo" }).includes("admit in a single sentence what is easy to get wrong about this book at first glance"));
});

t("Step 0 end to end: a solo prompt is READY and one-voiced, a solo trial is refused, a kept solo pick follows the form", () => {
  const SLUG = `zz-audio-step0-${process.pid}`, DIR = path.join(ROOT, "books", SLUG), P = path.join(DIR, "prompt.notebooklm.md");
  const run = (...a) => spawnSync(process.execPath, [path.join(__dirname, "make-prompt.js"), `--slug=${SLUG}`, ...a], { cwd: ROOT, encoding: "utf8", env: { ...process.env, USE_NVIDIA: "0" } });
  const base = ["--title=Zz Long Road", "--author=A. Writer", "--genre=memoir", "--skip-brief=test", "--engine=antidote", "--engine-why=a staged everyman cast carries every scene of this probe book", "--opening=scene/after/bet", "--pages=640"];
  const why = "--form-why=one person followed through the book from start to end";
  const book = () => JSON.parse(fs.readFileSync(path.join(DIR, "book.json"), "utf8"));
  const read = () => fs.readFileSync(P, "utf8"), block = (md) => md.match(/```\r?\n([\s\S]*?)\r?\n```/)[1];
  try {
    let r = run(...base, "--form=trial", why, "--audio=solo/investigative/deliberate/stings");
    assert.ok(r.status === 1 && /solo narrator needs a form/.test(r.stderr) && !fs.existsSync(path.join(DIR, "book.json")), r.stderr);
    r = run(...base, "--form=journey", why, "--audio=solo/investigative/deliberate/stings");
    assert.strictEqual(r.status, 0, r.stderr);
    assert.ok(/SES & TON → solo\/investigative\/deliberate\/stings/.test(r.stdout));
    const md0 = read(), a1 = book().audio;
    assert.strictEqual(a1.by, "agent");
    assert.ok(md0.includes("**Audio:** solo/investigative/deliberate/stings") && md0.includes("Hemen oluştur") && md0.includes("**`Özel İstem`**"));
    assert.ok(block(md0).startsWith("You are a documentary narrator doing") && block(md0).includes("- THE NARRATOR:") && block(md0).includes("AUDIO DIRECTION:"));
    assert.ok(block(md0).includes("English only (US audience). One documentary narrator, in the role this form gives you."));
    assert.ok(!TWO_PEOPLE.test(block(md0)), (block(md0).match(TWO_PEOPLE) || [])[0]);
    // finished as an agent does: a thesis and the twelve stations of a 640-page book
    const stations = ["the mill at dawn, an empty lunch pail", "the letter hidden in the flour tin", "a bus ticket bought with ring money", "the boarding house with one shared key", "a borrowed coat at the job interview", "the ledger that does not add up", "her brother's boots on the porch", "a hospital corridor, two paper cups", "the strike line in the first snow", "a house sold with its piano inside", "the courtroom bench and a folded map", "the mill again, its windows boarded"];
    const md = md0.replace(/- Build the discussion around one arguable thesis[^\n]*/, "- Thesis to prove: every road out of the mill is paid for by somebody left behind.\n\nTHE STATIONS OF THIS BOOK (in order):\n" + stations.map((x, i) => `${i + 1}. ${x}`).join("\n"));
    fs.writeFileSync(P, md);
    r = run("--check");
    assert.ok(r.status === 0 && /STEP 0 READY/.test(r.stdout), r.stdout);
    const c = checkNotebookPrompt(md, { title: "Zz Long Road", engine: "antidote", form: "journey", audio: a1 });
    assert.deepStrictEqual(c.errors, []);
    assert.ok(c.chars <= 5000 && !c.warnings.some((w) => /chars/.test(w)), `${c.chars} chars`);
    console.log(`      12-part solo journey: ${c.chars} characters`);
    // what --check catches
    const bad = (x, audio = a1) => checkNotebookPrompt(x, { title: "Zz Long Road", engine: "antidote", form: "journey", audio }).errors.join(" | ");
    fs.writeFileSync(P, md.replace("1. the mill at dawn", "1. the Two Hosts at the mill at dawn"));
    r = run("--check");
    assert.ok(r.status === 1 && /still says "two hosts"/.test(r.stdout), r.stdout);
    assert.ok(/still says "two hosts"/.test(bad(md.replace("- THE NARRATOR:", "- THE TWO HOSTS:"))));
    for (const leak of ["One host walks", "the hosts argue", "Host A opens", "the other host objects"]) assert.ok(/still says "two hosts"/.test(bad(md.replace("the mill at dawn", leak))), leak);
    for (const own of ["the party host at the mill", "the couple host a dinner"]) assert.strictEqual(bad(md.replace("the mill at dawn", own)), "", own);
    assert.ok(/lost its AUDIO DIRECTION \(- PACE:\)/.test(bad(md.replace("- PACE:", "- SPEED:"))));
    assert.ok(/lost its AUDIO DIRECTION/.test(bad(md.replace(/AUDIO DIRECTION:[\s\S]*?\n\n/, ""))));
    assert.ok(/book\.json says "duo\/wry\/taut\/dry"/.test(bad(md, A.parseAudio("duo/wry/taut/dry"))));
    // a re-run keeps the choice; a form that needs two people picks again
    run(...base, "--form=journey", why);
    assert.deepStrictEqual(book().audio, a1);
    run(...base, "--form=trial", why);
    assert.ok(book().audio.hosts === "duo" && book().audio.by === "audio-grammar" && block(read()).startsWith("You are two hosts doing"), JSON.stringify(book().audio));
    assert.ok(block(read()).includes("English only (US audience). Two hosts in real conversation, in the roles this form gives them."));
  } finally { fs.rmSync(DIR, { recursive: true, force: true }); }
});

t("every prompt already in the repo is judged as before: nothing about audio is asked of it", () => {
  const B = path.join(ROOT, "books");
  let seen = 0;
  for (const s of fs.readdirSync(B).filter((x) => !x.startsWith("zz-"))) {
    let md, b; try { md = fs.readFileSync(path.join(B, s, "prompt.notebooklm.md"), "utf8"); b = JSON.parse(fs.readFileSync(path.join(B, s, "book.json"), "utf8")); } catch { continue; }
    if (b.audio) continue; // made after this change
    const r = checkNotebookPrompt(md, { title: b.title, engine: b.engine, form: b.form && b.form.key, audio: null });
    assert.ok(!r.errors.some((e) => /AUDIO DIRECTION|for audio|two hosts/.test(e)), `${s}: ${r.errors.join(" | ")}`);
    seen++;
  }
  assert.ok(seen >= 10, `${seen} prompts read`);
});

// ── captions ────────────────────────────────────────────────────────────────────────────────────────────────────────
const cue = (a, b, ...lines) => `00:00:${a} --> 00:00:${b} align:start position:0%\n${lines.join("\n")}\n`;
const RAW = "WEBVTT\nKind: captions\nLanguage: en\n\n" + [
  cue("00.000", "02.000", " ", "[Music]"),
  cue("02.000", "02.010", "[Music]", " "),
  cue("02.010", "05.000", "[Music]", "She<00:00:02.400><c> hides</c><00:00:02.800><c> the</c><00:00:03.000><c> sheet</c><00:00:03.400><c> music</c>"),
  cue("05.000", "05.010", "She hides the sheet music", " "),
  cue("05.010", "08.000", "She hides the sheet music", "[Applause]"),
  cue("08.000", "08.010", "[Applause]", " "),
  cue("08.010", "11.000", "[Applause]", "in<00:00:08.300><c> a</c><00:00:08.600><c> drawer.</c><00:00:09.000><c>[Music]</c><00:00:09.500><c> ♪♪</c><00:00:10.000><c> Then</c>"),
  cue("11.000", "11.010", "in a drawer.[Music] ♪♪ Then", " "),
  cue("11.010", "14.000", "in a drawer.[Music] ♪♪ Then", "♪<00:00:11.500><c> music</c><00:00:12.000><c> plays.</c>"),
].join("\n");
const SPOKEN = "She hides the sheet music in a drawer. Then music plays.";
const V = require("./lib/vtt");

t("[Music] and ♪ are stripped, the spoken word is not, and a line without them is returned as it was", () => {
  for (const s of ["  the sheet music, played  twice ", "music", "(music)", "[sic] music", ""]) assert.strictEqual(V.stripAsrNoise(s), s);
  assert.strictEqual(V.stripAsrNoise("we hear [Music] sheet music ♪ here [SIGHS]"), "we hear sheet music here");
  assert.strictEqual(V.stripAsrNoise("[Music] [Laughter]"), "");
  assert.strictEqual(V.countAsrNoise("a [Music] b ♪♪ sheet music"), 2);
  assert.strictEqual(V.countAsrNoise(RAW), 5, "a rolling file repeats its lines; each tag counts once");
});

t("karaoke words of both engines: spoken words only", () => {
  assert.strictEqual(V.parseWords(RAW).map((w) => w.w).join(" "), SPOKEN);
  const src = fs.readFileSync(path.join(__dirname, "plan-vox.js"), "utf8"); // no exports: its two functions are read from the source
  const cut = (name) => { const a = src.indexOf(`function ${name}(`); assert.ok(a > 0, name); return src.slice(a, src.indexOf("\n}", a) + 2); };
  const voxWords = new Function("require", `${cut("tc")}\n${cut("parseWords")}\nreturn parseWords;`)(require);
  assert.deepStrictEqual(voxWords(RAW), V.parseWords(RAW));
});

t("clean.vtt, the first 30 seconds and the recording report", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "audio-grammar-")), inn = path.join(dir, "zz.vtt"), out = path.join(dir, "zz.clean.vtt");
  try {
    fs.writeFileSync(inn, RAW);
    const r = spawnSync(process.execPath, [path.join(__dirname, "clean-vtt.js"), inn, out], { cwd: ROOT, encoding: "utf8" });
    assert.ok(r.status === 0 && /5 non-speech tag/.test(r.stdout), r.stderr + r.stdout);
    const clean = fs.readFileSync(out, "utf8"), v = validateUploadVtt(clean);
    assert.deepStrictEqual([v.ok, v.errors], [true, []]);
    assert.ok(!/\[Music\]|\[Applause\]|♪/.test(clean));
    assert.strictEqual(clean.split("\n").filter((l) => l && !/WEBVTT|-->|^\d+$/.test(l)).join(" "), SPOKEN);
    const cues = require("./lib/first-30s").cuesFromVtt(RAW);
    assert.strictEqual(cues.map((c) => c.text).join(" "), SPOKEN);
    assert.ok(Math.abs(cues[0].t - 2.01) < 1e-6, "the first word, not the jingle");
    const report = (text) => { fs.writeFileSync(inn, text); return spawnSync(process.execPath, [path.join(__dirname, "narration-form-check.js"), `--vtt=${inn}`], { cwd: ROOT, encoding: "utf8" }).stdout; };
    const a = report(RAW);
    assert.ok(/, 11 words /.test(a) && /NON-SPEECH: 5 .*before the first spoken word/.test(a), a);
    const b = report("WEBVTT\n\n" + cue("00.000", "02.000", "She hides [Music] it") + "\n" + cue("02.000", "04.000", "♪ again"));
    assert.ok(/NON-SPEECH: 2 /.test(b) && !/before the first spoken word/.test(b), b);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

t("the source check and the transcript measure never hear [Music]", () => {
  const vtt = "WEBVTT\n\n" + cue("00.000", "02.000", "[Music]") + "\n" + cue("02.000", "04.000", "she waits for Zebulon [Applause] here ♪");
  assert.deepStrictEqual(require("./lib/narration-fidelity").check({ vtt, known: "" }).unknown.map((u) => u.name), ["Zebulon"]);
  assert.strictEqual(require("./lib/transcript-sameness").vttText(vtt), "she waits for Zebulon here");
  assert.strictEqual(require("./lib/transcript-sameness").vttText(RAW), SPOKEN);
});

t("the YPP dossier counts the audio profiles", () => {
  const D = require("./export-ypp-dossier");
  const ch = D.channel([{ slug: "a", audio: "solo/wry/taut/dry" }, { slug: "b", audio: "duo/wry/taut/dry" }, { slug: "c", audio: "duo/wry/taut/dry" }, { slug: "d", audio: null }]);
  assert.deepStrictEqual([ch.audioProfiles, ch.soloBooks], [2, 1]);
  assert.ok(D.md([], ch).includes("distinct audio profiles: 2 (solo narrator: 1)"));
});

console.log(`\n${n} checks passed`);
