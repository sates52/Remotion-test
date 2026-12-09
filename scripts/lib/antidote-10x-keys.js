/**
 * antidote-10x-keys.js — Shared registry of Antidote 10x Single-World device keys.
 *
 * Used by `scripts/storyboard.js` (merge validation + art.json passthrough) and
 * `scripts/plan-antidote.js` (pre-lock 10x passthrough + fullStage clear).
 */

const DEVICE_10X_KEYS = [
  "annotatedScene",
  "cohortGrid",
  "timelineScrub",
  "statSlam",
  "cutoutStage",
  "editorialSpread",
  "kineticManifesto",
  "decisionTree",
  "balanceScale",
  "stackReveal",
  "liveInterface",
  "comicStrip",
  "beforeAfterWipe",
  "spatialJourney",
  "chapterInterstitial",
  "visualEquation",
  "comparisonGrid",
  "dataMatrix",
  "realAnchor",
  "vennMerge",
  "explodedView",
  "gravityPile",
  "crumpleToss",
  "analyticsFunnel",
  "barRace",
  "upClose",
  "bookBlueprint",
  "mechanismChain",
  "evidenceBoard",
  "quoteDialogue",
  "hookPoster",
];

const EXTRA_10X_KEYS = ["shotIntent", "depthCarry", "stageMood", "bgImage", "transitionOverride", "assetRequests", "chapterLabel", "thumbnailHero"];

const ALL_10X_KEYS = [...DEVICE_10X_KEYS, ...EXTRA_10X_KEYS];

const PASSTHROUGH_10X_KEYS = [...DEVICE_10X_KEYS, "shotIntent", "depthCarry", "chapterLabel", "thumbnailHero"];

/**
 * P2-8 (2026-12-05): the scene-level cinema fields the rules ask the author for (cinema-rules.js) and the engine draws
 * (schema.ts sceneSchema: lighting → CinemaLight, atmosphere → AtmosphereOverlay, heroMoment → the cut before it,
 * shotScale → the scene light context). The merge refused them as "unsupported field" and the plan never carried them,
 * so no book ever showed them (foundation: 0 authored). Allowed values mirror schema.ts.
 */
const CINEMA_SCENE_FIELDS = {
  lighting: ["auto", "noirSpotlight", "neonNight", "candlelight", "coldFluorescent", "warmDaylight", "starkContrast"],
  atmosphere: ["none", "rain", "snow", "dust", "fog", "embers"],
  shotScale: ["wide", "medium", "closeUp", "twoShot", "overShoulder"],
  heroMoment: [true, false],
};
const CINEMA_SCENE_KEYS = Object.keys(CINEMA_SCENE_FIELDS);
/** an authored beat → ["<field>: <why>"] for values the engine cannot draw */
function cinemaFieldProblems(beat) {
  const out = [];
  for (const k of CINEMA_SCENE_KEYS) {
    if (!beat || beat[k] == null) continue;
    if (!CINEMA_SCENE_FIELDS[k].includes(beat[k])) out.push(`${k} "${beat[k]}" is not one of ${CINEMA_SCENE_FIELDS[k].join(" / ")}`);
  }
  return out;
}

const ALWAYS_FULL_STAGE_10X_KEYS = [
  "annotatedScene",
  "cohortGrid",
  "timelineScrub",
  "statSlam",
  "cutoutStage",
  "editorialSpread",
  "kineticManifesto",
  "decisionTree",
  "balanceScale",
  "stackReveal",
  "liveInterface",
  "comicStrip",
  "beforeAfterWipe",
  "spatialJourney",
  "chapterInterstitial",
  "comparisonGrid",
  "vennMerge",
  "explodedView",
  "gravityPile",
  "crumpleToss",
  "analyticsFunnel",
  "barRace",
  "upClose",
  "bookBlueprint",
  "mechanismChain",
  "evidenceBoard",
  "quoteDialogue",
  "hookPoster",
];

function hasAny10xDevice(obj) {
  return !!obj && DEVICE_10X_KEYS.some((k) => obj[k] != null);
}

function active10xDevice(obj) {
  if (!obj) return null;
  for (const k of DEVICE_10X_KEYS) {
    if (obj[k] != null) return k;
  }
  return null;
}

function isFullStage10x(obj) {
  if (!obj) return false;
  if (ALWAYS_FULL_STAGE_10X_KEYS.some((k) => obj[k] != null)) return true;
  if ((obj.visualEquation || obj.dataMatrix || obj.realAnchor) && !(Array.isArray(obj.cast) && obj.cast.length > 0)) {
    return true;
  }
  return false;
}

module.exports = {
  DEVICE_10X_KEYS,
  EXTRA_10X_KEYS,
  ALL_10X_KEYS,
  PASSTHROUGH_10X_KEYS,
  CINEMA_SCENE_FIELDS,
  CINEMA_SCENE_KEYS,
  cinemaFieldProblems,
  ALWAYS_FULL_STAGE_10X_KEYS,
  hasAny10xDevice,
  active10xDevice,
  isFullStage10x,
};
