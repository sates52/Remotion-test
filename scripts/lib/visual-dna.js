/**
 * visual-dna.js — Phase 5a "Original identity" (2026-12-01): every NEW Antidote book gets its own BookVisualDNA — a
 * physical MEDIUM (which sets the Flux art lock AND the engine's surface texture, fonts and default light from ONE
 * source, so the painted images and the drawn stage can never be two styles), a PALETTE allocated away from every film
 * already on the channel, a FRAME (16:9 full bleed or a 2.39:1 anamorphic matte) and a CAPTION style.
 *
 * Why: 29 fixed style packs rotated over 30 books; the channel's flat-rig films measure 25–52 % calibrated sameness to
 * each other (visual-sameness.js trueSameness), the painted american-psycho 7–16 %. The colour histogram is half of the
 * old `alike`, and every dark film falls into the same darkest bins — a new palette must leave them.
 *
 * Captions stay in the bottom band (y >= 820, under the v1 mute crop) in every style: a caption on the picture would put
 * the narration's words into the blind test's frame. Pure, deterministic (no Math.random): the same book gets the same
 * DNA for the same registry.
 */
"use strict";
const fs = require("fs");
const path = require("path");

/** 16 physical media. artLock = the Flux style phrase (concise: long locks drew false CONTENT_FILTERED). */
const MEDIA = {
  ukiyoeWoodblock: { label: "ukiyo-e woodblock print", artLock: "ukiyo-e woodblock print, flat bold color areas, carved outlines, washi paper grain", texture: "paperFiber", fonts: ["Cormorant Garamond", "Work Sans"], light: "warmDaylight", sat: 0.55 },
  charcoalSanguine: { label: "charcoal and red chalk drawing", artLock: "charcoal and red sanguine chalk drawing on toned paper, expressive smudged strokes", texture: "charcoalTooth", fonts: ["EB Garamond", "Lora"], light: "candlelight", sat: 0.35 },
  swissRiso: { label: "1960s Swiss risograph print", artLock: "1960s Swiss risograph print, two spot inks, misregistered overprint, bold geometric shapes", texture: "risoSpeckle", fonts: ["Archivo Black", "Space Grotesk"], light: "auto", sat: 0.85 },
  inkWatercolor: { label: "wet watercolor and ink", artLock: "loose wet watercolor and ink illustration, soft flowing washes, fine pen linework", texture: "paperFiber", fonts: ["Fraunces", "Lora"], light: "warmDaylight", sat: 0.5 },
  oilImpasto: { label: "oil impasto painting", artLock: "thick oil impasto painting, heavy visible brush strokes, rich chiaroscuro", texture: "canvasWeave", fonts: ["DM Serif Display", "Crimson Pro"], light: "noirSpotlight", sat: 0.6 },
  linocutMono: { label: "black-and-white linocut", artLock: "black and white linocut print, carved gouge marks, stark high contrast", texture: "woodGrainPrint", fonts: ["Bebas Neue", "Work Sans"], light: "starkContrast", sat: 0.15 },
  pastelNoir: { label: "pastel noir", artLock: "soft pastel noir illustration, chalky gradients, deep shadow shapes, moody rim light", texture: "charcoalTooth", fonts: ["Josefin Sans", "Inter"], light: "neonNight", sat: 0.45 },
  cyanotype: { label: "architectural cyanotype", artLock: "cyanotype blueprint print, prussian blue ground, white line drawing, sun-exposed paper", texture: "blueprintGrid", fonts: ["IBM Plex Mono", "Space Grotesk"], light: "coldFluorescent", sat: 0.7, hue: 212 },
  tornCollage: { label: "torn paper collage", artLock: "torn paper collage with newsprint fragments, cut shapes, layered paper shadows", texture: "collageTorn", fonts: ["Anton", "Work Sans"], light: "auto", sat: 0.6 },
  gildedMiniature: { label: "gilded miniature fresco", artLock: "gilded medieval miniature fresco, gold leaf accents, flat perspective, cracked plaster", texture: "gildedCrackle", fonts: ["Cormorant Garamond", "EB Garamond"], light: "candlelight", sat: 0.65 },
  anamorphicCinema: { label: "anamorphic cinema frame", artLock: "anamorphic widescreen cinema frame, painterly cinematic lighting, shallow depth, lens bloom", texture: "filmGrain", fonts: ["Bebas Neue", "Inter"], light: "noirSpotlight", sat: 0.5 },
  copperEngraving: { label: "copper engraving in sepia", artLock: "copperplate engraving, fine cross-hatching, sepia ink on cream laid paper", texture: "copperEngraving", fonts: ["Libre Baskerville", "Crimson Pro"], light: "warmDaylight", sat: 0.3 },
  gouachePoster: { label: "mid-century gouache poster", artLock: "mid-century gouache travel poster, matte flat shapes, limited palette, soft gradients", texture: "gouacheMatte", fonts: ["Syne", "Work Sans"], light: "warmDaylight", sat: 0.7 },
  graphiteAccent: { label: "graphite with one accent color", artLock: "monochrome graphite drawing with a single bright accent color, precise shading", texture: "graphiteSheen", fonts: ["Space Grotesk", "Inter"], light: "starkContrast", sat: 0.2 },
  silkscreenPop: { label: "silkscreen pop art", artLock: "silkscreen pop art print, halftone dots, bold flat color blocks, offset registration", texture: "silkscreenDots", fonts: ["Archivo Black", "Inter"], light: "auto", sat: 0.95 },
  pencilStoryboard: { label: "pencil storyboard sketch", artLock: "pencil storyboard sketch, gestural lines, grey marker tones, film framing marks", texture: "pencilTooth", fonts: ["Special Elite", "IBM Plex Mono"], light: "auto", sat: 0.15 },
};
const MEDIUM_IDS = Object.keys(MEDIA);

// matBoard: the whole picture scaled to 90 % inside the book's textured mat (nothing is covered — a 2.39 matte would hide
// the top titles of 7 devices; a true anamorphic frame needs per-device safe zones: Phase 5b)
const FRAMES = { fullBleed16x9: { scale: 1 }, matBoard: { scale: 0.9 }, anamorphic239: { scale: 1, matte: 138 } };
/** 6 caption styles — ALL in the bottom band (top edge >= 820) */
const CAPTIONS = ["cinemaSubtitle", "editorialBar", "typewriterStrip", "serifItalicPlain", "condensedCaps", "inkLabel"];

// ── colour (deterministic HSL → hex, the 64-bin RGB fingerprint the visual-sameness measure uses) ────────────────────
function hsl(h, s, l) {
  h = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  const to = (v) => Math.round((v + m) * 255).toString(16).padStart(2, "0");
  return `#${to(r)}${to(g)}${to(b)}`.toUpperCase();
}
const rgbOf = (hex) => { const n = parseInt(String(hex).replace("#", ""), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const lum = (hex) => { const [r, g, b] = rgbOf(hex).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const bin = (hex) => { const [r, g, b] = rgbOf(hex); return (r >> 6) * 16 + (g >> 6) * 4 + (b >> 6); };
const cosine = (a, b) => { let d = 0, na = 0, nb = 0; for (let i = 0; i < a.length; i++) { d += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; } return na && nb ? d / Math.sqrt(na * nb) : 0; };

/** a colour's plain English name for a Flux prompt ("deep violet", "pale teal", "charcoal") */
function colorName(hex) {
  const [r, g, b] = rgbOf(hex).map((v) => v / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  if (s < 0.15) return l < 0.25 ? "charcoal" : l > 0.8 ? "ivory" : "grey";
  let h = d === 0 ? 0 : mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h = (h * 60 + 360) % 360;
  const names = [[15, "red"], [40, "orange"], [55, "amber"], [70, "yellow"], [95, "lime"], [150, "green"], [175, "teal"], [195, "cyan"], [220, "azure"], [255, "blue"], [285, "violet"], [320, "magenta"], [345, "rose"], [361, "red"]];
  const name = names.find(([lim]) => h < lim)[1];
  return `${l < 0.3 ? "deep " : l > 0.72 ? "pale " : ""}${name}`;
}

/** the share of the frame each palette role covers in a typical 10x film (for the predicted fingerprint) */
const ROLE_SHARE = { bg: 0.46, bgAlt: 0.16, surface: 0.12, ink: 0.08, muted: 0.04, accent: 0.07, accent2: 0.04, surfaceBorder: 0.03 };
/** a palette → its predicted 64-bin colour fingerprint (L1-normalised) */
function fingerprintOf(palette) {
  const h = new Array(64).fill(0);
  for (const [role, w] of Object.entries(ROLE_SHARE)) if (palette[role]) h[bin(palette[role])] += w;
  const s = h.reduce((a, b) => a + b, 0) || 1;
  return h.map((v) => v / s);
}

/** a full ArtPalette from a base hue / accent hue / polarity / saturation, readable (ink contrast >= 7) */
function paletteFrom({ hue, accentHue, polarity, sat, inkL = null }) {
  const dark = polarity === "dark";
  const s = Math.max(0.12, Math.min(0.9, sat));
  // dark grounds are lifted out of the darkest bin (one channel >= 64): the channel's dark films all sit at bin 0
  const bg = dark ? hsl(hue, Math.max(0.45, s), 0.2) : hsl(hue, s * 0.55, 0.86);
  const bgAlt = dark ? hsl(hue, Math.max(0.4, s * 0.9), 0.27) : hsl(hue, s * 0.5, 0.78);
  const surface = dark ? hsl(hue, Math.max(0.35, s * 0.8), 0.32) : hsl(hue, s * 0.35, 0.93);
  const surfaceBorder = dark ? hsl(hue, 0.3, 0.42) : hsl(hue, 0.25, 0.7);
  // the ink is tinted with the book's hue (a pure white / black ink is in every film's histogram)
  const ink = dark ? hsl(hue, (inkL ?? 0.94) >= 0.9 ? 0.35 : 0.62, inkL ?? 0.94) : hsl(hue, 0.45, inkL ?? 0.1);
  const muted = dark ? hsl(hue, 0.2, 0.74) : hsl(hue, 0.3, 0.32);
  const accent = dark ? hsl(accentHue, 0.8, 0.62) : hsl(accentHue, 0.75, 0.38);
  const accent2 = dark ? hsl(accentHue + 40, 0.6, 0.7) : hsl(accentHue + 40, 0.6, 0.34);
  const danger = hsl(accentHue + 180 > 330 || accentHue + 180 < 30 ? 205 : 355, 0.75, dark ? 0.6 : 0.42);
  const positive = hsl(145, 0.55, dark ? 0.58 : 0.33);
  return { bg, bgAlt, surface, surfaceBorder, ink, muted, accent, accent2, danger, positive };
}

// ── the registry: every film already on the channel, as a colour fingerprint ─────────────────────────────────────────
const REGISTRY_FILE = (root) => path.join(root, "data", "visual-dna-registry.json");
function readRegistry(root) { try { return JSON.parse(fs.readFileSync(REGISTRY_FILE(root), "utf8")); } catch { return { note: "", films: {} }; } }

/** the nearest registered film by fingerprint cosine → { slug, cosine } */
function nearestFilm(fp, registry, exclude = null) {
  let best = { slug: null, cosine: 0 };
  for (const [slug, f] of Object.entries((registry && registry.films) || {})) {
    if (slug === exclude || !Array.isArray(f.hist) || f.hist.length !== 64) continue;
    const c = cosine(fp, f.hist);
    if (c > best.cosine) best = { slug, cosine: c };
  }
  return best;
}

/** small deterministic hash of a string (book slug) → 0..1 */
function seedOf(s) { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return ((h >>> 0) % 100000) / 100000; }

const PALETTE_TARGET = 0.08; // predicted fingerprint cosine to every registered film

/**
 * Allocate a palette for a book: search hue × accent × polarity, keep readable candidates, take the one whose
 * predicted fingerprint is FARTHEST from every registered film (min of max cosine); ties broken by the book's seed.
 * -> { palette, polarity, hue, accentHue, fingerprint, nearest: {slug, cosine}, meetsTarget }
 */
function allocateUniquePalette({ slug, medium, registry, polarity = null }) {
  const m = MEDIA[medium] || MEDIA.inkWatercolor;
  const seed = seedOf(slug);
  const hues = m.hue != null ? [m.hue - 8, m.hue, m.hue + 8] : Array.from({ length: 36 }, (_, i) => i * 10);
  const pols = polarity ? [polarity] : ["dark", "light"];
  let best = null;
  for (const pol of pols) for (const hue of hues) for (const off of [150, 180, 210, 120, 240]) for (const inkL of (pol === "dark" ? [0.94, 0.86, 0.8, 0.76] : [0.1, 0.16])) {
    const pal = paletteFrom({ hue, accentHue: hue + off, polarity: pol, sat: m.sat, inkL });
    if (contrast(pal.ink, pal.bg) < 7 || contrast(pal.ink, pal.surface) < 4.5) continue;
    const fp = fingerprintOf(pal);
    const near = nearestFilm(fp, registry, slug);
    const tie = Math.abs(((hue / 360 + off / 1000) % 1) - seed); // the book's own seed decides among equals
    const score = near.cosine + tie * 1e-3;
    if (!best || score < best.score) best = { score, palette: pal, polarity: pol, hue, accentHue: (hue + off) % 360, fingerprint: fp, nearest: near };
  }
  return { ...best, meetsTarget: best.nearest.cosine <= PALETTE_TARGET };
}

/** the medium for a book: the one farthest (in the registry's recent media) from what the channel used last */
function pickMedium({ slug, registry, minorHarm = false, prefer = null }) {
  if (prefer && MEDIA[prefer]) return prefer;
  const used = Object.values((registry && registry.films) || {}).map((f) => f.medium).filter(Boolean);
  const recent = used.slice(-8);
  const counts = Object.fromEntries(MEDIUM_IDS.map((id) => [id, used.filter((u) => u === id).length + recent.filter((u) => u === id).length * 3]));
  const seed = seedOf(slug);
  let candidates = MEDIUM_IDS.slice();
  if (minorHarm) {
    try { const { validateMinorHarmSafePrompt } = require("./build-10x-prompts"); candidates = candidates.filter((id) => validateMinorHarmSafePrompt(MEDIA[id].artLock, { mode: "scene" }).ok); } catch { /* keep all */ }
  }
  candidates.sort((a, b) => counts[a] - counts[b] || Math.abs(MEDIUM_IDS.indexOf(a) / 16 - seed) - Math.abs(MEDIUM_IDS.indexOf(b) / 16 - seed));
  return candidates[0];
}

/**
 * The whole DNA for a book (deterministic). opts: { medium?, frame?, caption?, polarity? } — an author / operator choice wins.
 * -> { version, medium, label, artLock, texture, fonts {display, body}, light, palette, polarity, frame, matte, caption,
 *      fingerprint, nearest, meetsTarget }
 */
function planDna({ slug, book = {}, registry = { films: {} }, opts = {} }) {
  const minorHarm = !!(book.engineProfile && book.engineProfile.minorHarm);
  const medium = pickMedium({ slug, registry, minorHarm, prefer: opts.medium });
  const m = MEDIA[medium];
  const pal = allocateUniquePalette({ slug, medium, registry, polarity: opts.polarity || null });
  const seed = seedOf(slug + ":frame");
  // Phase 5b: the 2.39 anamorphic frame only for a PAINTED book (its devices keep their words under the matte; a flat-rig
  // told stage puts its titles at y 96–160, under the matte)
  let illustrated = false;
  try { const { STYLE_PACKS } = require("./style-packs"); const p = book.stylePack && STYLE_PACKS[book.stylePack]; illustrated = !!(p && p.castMode === "illustrated") && !minorHarm; } catch { illustrated = false; }
  const frame = opts.frame && FRAMES[opts.frame] ? opts.frame
    : illustrated && (medium === "anamorphicCinema" || medium === "pastelNoir" || medium === "oilImpasto") ? "anamorphic239"
    : (["copperEngraving", "gildedMiniature", "ukiyoeWoodblock", "inkWatercolor", "charcoalSanguine"].includes(medium) || seed > 0.6 ? "matBoard" : "fullBleed16x9");
  const usedCaps = Object.values(registry.films || {}).map((f) => f.caption).filter(Boolean).slice(-5);
  const caption = opts.caption && CAPTIONS.includes(opts.caption) ? opts.caption : CAPTIONS.slice().sort((a, b) => usedCaps.filter((u) => u === a).length - usedCaps.filter((u) => u === b).length || (CAPTIONS.indexOf(a) + Math.floor(seedOf(slug + ":cap") * 6)) % 6 - (CAPTIONS.indexOf(b) + Math.floor(seedOf(slug + ":cap") * 6)) % 6)[0];
  // ONE SOURCE, colours too (Phase 5a proof r2: the three DNA films still shared 46–56 % of their colour histogram —
  // the Flux images carry most of a frame's colour, and they were drawn in Flux's own greys and marble whites): the
  // palette is named in every Flux prompt, so the images are painted in the book's colours
  const paletteWords = `${colorName(pal.palette.bg)}, ${colorName(pal.palette.accent)} and ${colorName(pal.palette.ink)} color palette`;
  // Phase 5c: the book's room tone (scripts/gen-ambient-beds.js), chosen from the medium's light
  const bed = { noirSpotlight: "noirLow", neonNight: "nightRain", candlelight: "warmPad", warmDaylight: "warmPad", coldFluorescent: "coldAir", starkContrast: "noirLow" }[m.light] || "warmPad";
  return {
    version: 1, bed, medium, label: m.label, artLock: `${m.artLock}, ${paletteWords}`, mediumLock: m.artLock, paletteWords, texture: m.texture, fonts: { display: m.fonts[0], body: m.fonts[1] }, light: m.light,
    palette: pal.palette, polarity: pal.polarity, hue: pal.hue, accentHue: pal.accentHue, frame, frameScale: FRAMES[frame].scale, caption,
    fingerprint: pal.fingerprint.map((v) => Math.round(v * 1000) / 1000), nearest: { slug: pal.nearest.slug, cosine: Math.round(pal.nearest.cosine * 1000) / 1000 }, meetsTarget: pal.meetsTarget,
  };
}

/** problems with a DNA against the registry (the check a merge / qa runs) */
function dnaProblems(dna, registry, slug = null) {
  const out = [];
  if (!dna || !MEDIA[dna.medium]) out.push(`visualDna.medium "${dna && dna.medium}" is not one of ${MEDIUM_IDS.join(", ")}`);
  if (dna && !FRAMES[dna.frame]) out.push(`visualDna.frame "${dna.frame}" — ${Object.keys(FRAMES).join(" | ")}`);
  if (dna && !CAPTIONS.includes(dna.caption)) out.push(`visualDna.caption "${dna.caption}" — ${CAPTIONS.join(" | ")}`);
  if (dna && dna.palette) {
    const near = nearestFilm(fingerprintOf(dna.palette), registry, slug);
    if (near.cosine > PALETTE_TARGET) out.push(`visualDna palette is ${Math.round(near.cosine * 100)} % like ${near.slug}'s colours (target <= ${PALETTE_TARGET * 100} %)`);
    if (contrast(dna.palette.ink, dna.palette.bg) < 7) out.push("visualDna palette: ink on bg contrast < 7:1");
  }
  return out;
}

/** the book's DNA as artDirection fields (plan-antidote merges them; absent DNA = nothing changes) */
function artDirectionOf(dna) {
  if (!dna || !MEDIA[dna.medium]) return {};
  return {
    style: dna.artLock, palette: dna.palette, polarity: dna.polarity, fontDisplay: `"${dna.fonts.display}"`, fontBody: `"${dna.fonts.body}"`,
    dnaMedium: dna.medium, dnaTexture: dna.texture, frame: dna.frame, captionArch: dna.caption,
  };
}

/** a style pack with the DNA's Flux lock (what storyboard merge hands to build-10x-prompts) */
function packWithDna(pack, book) {
  const dna = book && book.visualDna;
  if (!dna || !MEDIA[dna.medium]) return pack;
  return { ...(pack || {}), artLock: dna.artLock };
}

/** register a book (its DNA, or a measured film histogram) */
function registerFilm(registry, slug, entry) {
  const films = { ...((registry && registry.films) || {}) };
  films[slug] = { ...(films[slug] || {}), ...entry };
  return { ...(registry || {}), films };
}

module.exports = { colorName, MEDIA, MEDIUM_IDS, FRAMES, CAPTIONS, PALETTE_TARGET, ROLE_SHARE, hsl, contrast, fingerprintOf, paletteFrom, readRegistry, REGISTRY_FILE, nearestFilm, allocateUniquePalette, pickMedium, planDna, dnaProblems, artDirectionOf, packWithDna, registerFilm, seedOf };
