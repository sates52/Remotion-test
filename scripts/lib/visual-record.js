/**
 * visual-record.js — the per-book record of scripts/visual-sameness.js (2026-12-18, YPP "repetitive content").
 *
 * The channel's films are compared frame for frame (pHash layout + colour palette, stills rendered on GitHub Actions).
 * Until now that was a hand-run report. This module is what lets preview-state treat it as a STAGE:
 *   - pickReferences(): the films a new book is compared with = the newest rows of the publish register (frozen.js
 *     table, by date) whose planned config is on disk in this checkout — never the book itself
 *   - record file books/<slug>/visual-sameness.json, bound to the SHA-256 of the book's final config (a changed film is
 *     a new measurement, exactly like transcript-sameness is bound to the VTT)
 *   - summarize(): the record's headline for the status line
 * Report only: data/quality-policy.json → visualSameness.reviewAlike marks a film REVIEW, no stage stops on it.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const read = (p) => { try { return JSON.parse(fs.readFileSync(p, "utf8").replace(/^﻿/, "")); } catch { return null; } };
const sha = (p) => { try { return crypto.createHash("sha256").update(fs.readFileSync(p)).digest("hex"); } catch { return null; } };

const recordPath = (root, slug) => path.join(root, "books", slug, "visual-sameness.json");
const readRecord = (root, slug) => read(recordPath(root, slug));
const configFileOf = (root, slug) => {
  for (const f of ["config.antidote.json", "config.vox.json"]) { const p = path.join(root, "books", slug, f); if (fs.existsSync(p)) return p; }
  return null;
};
const configSha = (root, slug) => { const f = configFileOf(root, slug); return f ? sha(f) : null; };

/** register rows (slug + date), newest first */
function registerRows(root) {
  let md = ""; try { md = fs.readFileSync(path.join(root, "PUBLISHED_BOOKS.md"), "utf8"); } catch { return []; }
  const rows = [...md.matchAll(/^\|\s*\d+\s*\|\s*`([^`]+)`\s*\|[^|]*\|\s*(\d{4}-\d{2}-\d{2})/gm)].map((m) => ({ slug: m[1], date: m[2] }));
  return rows.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

/** the newest `n` published films with a planned config on disk (not the book itself) */
function pickReferences(root, slug, n = 5) {
  const out = [], seen = new Set([slug]);
  for (const r of registerRows(root)) {
    if (out.length >= n) break;
    if (seen.has(r.slug)) continue;
    seen.add(r.slug);
    if (configFileOf(root, r.slug)) out.push(r.slug);
  }
  return out;
}

/** the subject film's row out of a compareAll() result → the record (bound to the config) */
function buildRecord(root, slug, result, { tag, refs, frames, bar }) {
  const near = result.nearest && result.nearest[slug];
  const pairs = (result.pairs || []).filter((p) => p.a === slug || p.b === slug)
    .map((p) => ({ with: p.a === slug ? p.b : p.a, layout: p.layout, palette: p.palette, alike: p.alike, trueSameness: p.trueSameness ?? null, trueSamenessV2: p.trueSamenessV2 ?? null }))
    .sort((x, y) => y.alike - x.alike);
  const review = Number.isFinite(bar) && near ? near.alike >= bar : null;
  return {
    slug, at: new Date().toISOString(), tag, frames, refs,
    configSha256: configSha(root, slug),
    nearest: near ? { to: near.to, alike: near.alike } : null,
    dark: result.dark ? result.dark[slug] ?? null : null,
    reviewAlike: Number.isFinite(bar) ? bar : null,
    verdict: review === null ? "MEASURED" : review ? "REVIEW" : "OK",
    pairs,
  };
}

function summarize(rec) {
  const pct = (x) => `${Math.round(x * 100)} %`;
  if (!rec || !rec.nearest) return "no comparison";
  const worstV2 = (rec.pairs || []).filter((p) => p.trueSamenessV2 != null).sort((a, b) => b.trueSamenessV2 - a.trueSamenessV2)[0];
  return `nearest ${rec.nearest.to} alike ${pct(rec.nearest.alike)}${rec.reviewAlike != null ? ` (REVIEW ≥ ${pct(rec.reviewAlike)})` : ""}${worstV2 ? `; trueSamenessV2 ${pct(worstV2.trueSamenessV2)} vs ${worstV2.with}` : ""}; ${rec.refs.length} film(s) compared`;
}

module.exports = { recordPath, readRecord, configSha, configFileOf, registerRows, pickReferences, buildRecord, summarize };
