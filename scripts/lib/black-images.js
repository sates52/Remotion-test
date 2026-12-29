"use strict";
/**
 * black-images.js — which images on disk are (almost) black (2026-12-24, ninth-house + storyworthy: hosted NVIDIA Flux
 * returned black PNGs; generate-assets.py kept them, and lookdev-preview rendered and reported the look-dev "ok").
 * The same test as colab-flux.py is_black: the brightest pixel of the greyscale image is under 20. Seconds-long (PIL).
 * blackImages(files) → { black: [file], unknown: bool } — unknown when python / PIL is not available (then nothing is
 * claimed: black stays []).
 */
const { spawnSync } = require("child_process");

const PY = [
  "import sys, json",
  "from PIL import Image",
  "out = []",
  "for p in json.load(sys.stdin):",
  "    try:",
  "        if Image.open(p).convert('L').getextrema()[1] < 20: out.append(p)",
  "    except Exception: pass",
  "print(json.dumps(out))",
].join("\n");

function blackImages(files) {
  const list = (files || []).filter(Boolean);
  if (!list.length) return { black: [], unknown: false };
  for (const py of ["python", "python3"]) {
    const r = spawnSync(py, ["-c", PY], { input: JSON.stringify(list), encoding: "utf8", maxBuffer: 16 * 1024 * 1024 });
    if (r.status === 0) {
      try { return { black: JSON.parse(String(r.stdout).trim().split(/\r?\n/).pop()), unknown: false }; } catch { /* next */ }
    }
  }
  return { black: [], unknown: true };
}

module.exports = { blackImages };
