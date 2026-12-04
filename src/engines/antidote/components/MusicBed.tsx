import React from "react";
import { Audio, staticFile, useVideoConfig } from "remotion";

/**
 * MusicBed — Phase 5c (2026-12-01): a very soft room tone under the narration. Operator: "tamam ama çok soft, hafif ve
 * rahatsız etmemeli". The beds are the channel's own (scripts/gen-ambient-beds.js: synthesised, no third-party audio,
 * nothing Content ID could claim): noirLow, warmPad, coldAir, nightRain — no melody, rhythm or hit.
 *
 * Opt-in by data: `meta.musicBed` = "<bed id>" or { bed, gain? } (a BookVisualDNA book gets one at plan time; book.json
 * `musicBed: false` turns it off). Absent = no bed, exactly as before (separate from meta.sfx, which stays off).
 * Level: the file is about -24..-28 LUFS; played at BED_GAIN (-10.5 dB) → about -35..-38 LUFS, and DUCKED a further
 * -5 dB while a caption (the narration) is on screen → about -40..-43 LUFS under a -14 LUFS voice. Fades in over 2 s
 * and out over the last 3 s; the duck ramps over 12 frames (no pumping).
 */
export const BED_IDS = ["noirLow", "warmPad", "coldAir", "nightRain"] as const;
export const BED_GAIN = 0.3;
export const DUCK = 0.56;
const RAMP = 12;

type Cap = { startFrame: number; endFrame: number };

/** the bed's gain on a frame (pure, exported for tests) */
export function bedVolume(frame: number, total: number, caps: Cap[], gain = BED_GAIN): number {
  // distance (frames) into / out of the nearest speech span → a 0..1 duck amount with a RAMP-frame slope
  let duck = 0;
  for (const c of caps) {
    if (frame < c.startFrame - RAMP) continue;
    if (frame > c.endFrame + RAMP) continue;
    const inside = frame >= c.startFrame && frame <= c.endFrame ? 1 : frame < c.startFrame ? 1 - (c.startFrame - frame) / RAMP : 1 - (frame - c.endFrame) / RAMP;
    duck = Math.max(duck, Math.max(0, Math.min(1, inside)));
    if (duck >= 1) break;
  }
  const fadeIn = Math.min(1, frame / 60), fadeOut = Math.min(1, Math.max(0, (total - frame) / 90));
  return gain * (1 - (1 - DUCK) * duck) * fadeIn * fadeOut;
}

export const MusicBed: React.FC<{ bed?: unknown; captions?: Cap[] }> = ({ bed, captions = [] }) => {
  const { durationInFrames } = useVideoConfig();
  const spec = typeof bed === "string" ? { bed } : bed && typeof bed === "object" ? (bed as { bed?: string; gain?: number }) : null;
  const id = spec && spec.bed && (BED_IDS as readonly string[]).includes(spec.bed) ? spec.bed : null;
  if (!id) return null;
  const gain = spec && Number.isFinite(spec.gain) ? Math.max(0, Math.min(0.5, Number(spec.gain))) : BED_GAIN;
  const caps = [...captions].sort((a, b) => a.startFrame - b.startFrame);
  return <Audio data-music-bed={id} src={staticFile(`sfx/beds/${id}.wav`)} loop volume={(f) => bedVolume(f, durationInFrames, caps, gain)} />;
};
