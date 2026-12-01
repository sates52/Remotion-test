import React from "react";
import { useCurrentFrame } from "remotion";
import { ANTIDOTE_FONT } from "./KineticText";
import type { CaptionSpec } from "../schema";
import { useSkin, SKIN_FONT, isLight } from "./skin";
import { isLightPalette, resolveArtFonts, resolveArtPalette, useArtDirection } from "./artDirection";

/**
 * CaptionLayer — non-intrusive word-timed subtitles.
 *
 * Lives in a RESERVED bottom safe-zone (≈ lower 12%) so it never competes with
 * the character stage or the kinetic callouts (those stay in the upper/mid
 * zones). Clean semi-transparent band; the currently-spoken word gets a SUBTLE
 * highlight (color, not a box) — readable, not karaoke-loud.
 *
 * Rendered at the composition's top level → uses the ABSOLUTE frame, so caption
 * frames (startFrame/endFrame/words) are global, independent of scene Sequences.
 */
export const DNA_CAPTIONS = ["cinemaSubtitle", "editorialBar", "typewriterStrip", "serifItalicPlain", "condensedCaps", "inkLabel"];
/** the bottom band every DNA caption lives in: its block never rises above this y (tested) */
export const DNA_CAPTION_TOP_MIN = 832;

const DnaCaption: React.FC<{ arch: string; words: { w: string; s: number; e: number }[]; frame: number }> = ({ arch, words, frame }) => {
  const ad = useArtDirection();
  const pal = resolveArtPalette(ad);
  const fonts = resolveArtFonts(ad);
  const light = isLightPalette(pal);
  const onDark = "#F7F3EA";
  // per style: font, size, case, the block (box / strip / rule / none) and the spoken-word mark
  const S = {
    cinemaSubtitle: { font: fonts.body, size: 42, weight: 600, upper: false, italic: false, color: onDark, box: null as React.CSSProperties | null, shadow: "0 2px 6px rgba(0,0,0,0.95), 0 0 18px rgba(0,0,0,0.6)", mark: "color" },
    editorialBar: { font: fonts.body, size: 40, weight: 600, upper: false, italic: false, color: pal.ink, box: { background: `${pal.surface}EE`, borderLeft: `8px solid ${pal.accent}`, padding: "12px 28px", borderRadius: 2 }, shadow: "none", mark: "underline" },
    typewriterStrip: { font: fonts.body, size: 40, weight: 500, upper: false, italic: false, color: light ? pal.ink : onDark, box: { background: light ? `${pal.bgAlt}F2` : "rgba(12,12,12,0.86)", padding: "14px 40px", borderTop: `2px solid ${pal.accent}` }, shadow: "none", mark: "color" },
    serifItalicPlain: { font: fonts.display, size: 44, weight: 500, upper: false, italic: true, color: onDark, box: null, shadow: "0 2px 8px rgba(0,0,0,0.9)", mark: "color" },
    condensedCaps: { font: fonts.display, size: 40, weight: 700, upper: true, italic: false, color: onDark, box: { background: "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.72) 60%)", padding: "18px 40px 10px" }, shadow: "0 2px 6px rgba(0,0,0,0.8)", mark: "color" },
    inkLabel: { font: fonts.body, size: 40, weight: 600, upper: false, italic: false, color: pal.ink, box: { background: pal.surface, border: `3px solid ${pal.accent}`, padding: "10px 26px", borderRadius: 6, boxShadow: "0 8px 0 rgba(0,0,0,0.35)" }, shadow: "none", mark: "background" },
  }[arch as "cinemaSubtitle"] ?? null;
  if (!S) return null;
  return (
    <div data-dna-caption={arch} style={{ position: "absolute", left: 0, right: 0, bottom: 30, display: "flex", justifyContent: "center", pointerEvents: "none", zIndex: 20 }}>
      <div style={{ maxWidth: 1560, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: `0 ${Math.round(S.size * 0.28)}px`, fontFamily: S.font, fontSize: S.size, fontWeight: S.weight, fontStyle: S.italic ? "italic" : "normal", lineHeight: 1.22, letterSpacing: S.upper ? "0.04em" : undefined, textTransform: S.upper ? "uppercase" : undefined, color: S.color, textShadow: S.shadow, textAlign: "center", ...(S.box || {}) }}>
        {words.map((w, i) => {
          const on = w.s >= 0 && frame >= w.s && frame <= w.e;
          const mark: React.CSSProperties = !on ? {} : S.mark === "underline" ? { boxShadow: `inset 0 -4px 0 ${pal.accent}` } : S.mark === "background" ? { background: `${pal.accent}44` } : { color: S.color === onDark ? (light ? pal.accent : pal.accent) : pal.accent };
          return <span key={i} style={{ ...mark }}>{w.w}</span>;
        })}
      </div>
    </div>
  );
};

export const CaptionLayer: React.FC<{ captions: CaptionSpec[]; accent?: string }> = ({ captions, accent = "#F5C544" }) => {
  const frame = useCurrentFrame();
  const ad = useArtDirection();
  if (ad?.captions === "off") return null;
  const cap = captions.find((c) => frame >= c.startFrame && frame <= c.endFrame);
  if (!cap) return null;

  const words = cap.words && cap.words.length ? cap.words : cap.text.split(/\s+/).map((w) => ({ w, s: -1, e: -1 }));
  // PHASE 5a BookVisualDNA: the book's own caption style — six hands, ALL in the bottom band (the block's top edge stays
  // below y 820, the v1 mute crop: a caption on the picture would put the narration's words into the blind test frame)
  const arch = (ad as { captionArch?: string } | null)?.captionArch;
  if (arch && DNA_CAPTIONS.includes(arch)) return <DnaCaption arch={arch} words={words} frame={frame} />;
  if (ad?.captions === "minimal") {
    const pal = resolveArtPalette(ad);
    const light = isLightPalette(pal);
    const fonts = resolveArtFonts(ad);
    const g = ad?.layoutGrammar || "centered";
    const cStyle = ad?.captionStyle || "editorialBar";
    const leftAlign = cStyle !== "kineticPill" && cStyle !== "cinemaLower" && (ad?.captionAlign === "left" || g === "editorialLeft" || g === "editorialRight" || g === "splitSpine" || g === "magazineMasthead");
    const padLeft = g === "editorialLeft" ? 560 : g === "magazineMasthead" ? 196 : leftAlign ? 88 : 180;
    const padRight = g === "editorialRight" ? 560 : leftAlign ? 180 : 180;
    const padBottom = g === "cinemaWide" ? 24 : 28;
    const bgGrad =
      g === "cinemaWide" || cStyle === "kineticPill" || cStyle === "cinemaLower"
        ? "transparent"
        : light
          ? `linear-gradient(180deg, rgba(250,247,240,0) 0%, ${pal.bg}E0 42%, ${pal.bg}FA 100%)`
          : "linear-gradient(180deg, rgba(8,10,15,0) 0%, rgba(8,10,15,0.68) 48%, rgba(8,10,15,0.92) 100%)";
    return (
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          padding: `36px ${padRight}px ${padBottom}px ${padLeft}px`,
          background: bgGrad,
          textAlign: leftAlign ? "left" : "center",
          fontFamily: fonts.body,
          fontWeight: 600,
          fontSize: g === "cinemaWide" ? 32 : 36,
          lineHeight: 1.26,
          color: g === "cinemaWide" ? "#F8F5EE" : light ? pal.ink : "#F8F5EE",
          textShadow: cStyle === "kineticPill" ? "none" : g === "cinemaWide" || cStyle === "cinemaLower" ? "0 2px 10px rgba(0,0,0,0.9)" : light ? "0 1px 10px rgba(255,255,255,0.92)" : "0 2px 12px rgba(0,0,0,0.88)",
          display: "flex",
          justifyContent: leftAlign ? "flex-start" : "center",
          pointerEvents: "none",
          zIndex: 20,
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: leftAlign ? "flex-start" : "center",
            gap: "0 11px",
            borderLeft: cStyle === "editorialBar" && leftAlign ? `5px solid ${pal.accent}` : undefined,
            borderTop: cStyle === "printRule" ? `2px solid ${pal.accent}88` : undefined,
            paddingLeft: cStyle === "editorialBar" && leftAlign ? 18 : cStyle === "kineticPill" ? 24 : 0,
            paddingRight: cStyle === "kineticPill" ? 24 : 0,
            paddingTop: cStyle === "printRule" ? 10 : cStyle === "kineticPill" ? 10 : 0,
            paddingBottom: cStyle === "kineticPill" ? 10 : 0,
            borderRadius: cStyle === "kineticPill" ? 999 : undefined,
            background: cStyle === "kineticPill" ? pal.surface : undefined,
            border: cStyle === "kineticPill" ? `2px solid ${pal.surfaceBorder}` : undefined,
            boxShadow: cStyle === "kineticPill" ? "0 10px 26px rgba(0,0,0,0.28)" : undefined,
          }}
        >
          {words.map((w, i) => {
            const on = w.s >= 0 && frame >= w.s && frame <= w.e;
            return (
              <span
                key={i}
                style={{
                  color: on ? pal.accent : g === "cinemaWide" ? "#F8F5EE" : light ? pal.ink : "#F8F5EE",
                  fontWeight: on ? 800 : 600,
                  borderBottom: light && g !== "cinemaWide" && on ? `3px solid ${pal.accent}` : undefined,
                }}
              >
                {w.w}
              </span>
            );
          })}
        </div>
      </div>
    );
  }
  // THE BOOK'S SKIN (skin.tsx): how the subtitles are SET. Same band, same size, same words — another hand.
  const { skin, accent: bookAccent } = useSkin();
  const def = skin.caption === "box" && skin.font === "poppins"; // the channel's look: exactly as before
  const look = skin.caption === "paper" ? { background: "#F4EFE6", color: "#1A1412", borderRadius: 6, boxShadow: "0 6px 0 rgba(26,20,18,0.85)", on: isLight(bookAccent) ? "#8A2A0C" : bookAccent }
    : skin.caption === "tape" ? { background: "#1A1412", color: "#F4F1EA", borderRadius: 0, boxShadow: `-14px 0 0 ${bookAccent}`, on: bookAccent }
    : skin.caption === "bar" ? { background: "rgba(17,19,24,0.82)", color: "#FFFFFF", borderRadius: 0, boxShadow: `0 8px 0 ${bookAccent}`, on: isLight(bookAccent) ? bookAccent : "#FFD9A0" }
    : { background: "rgba(17,19,24,0.72)", color: "#F4F1EA", borderRadius: 18, boxShadow: "0 8px 24px rgba(0,0,0,0.28)", on: def ? accent : bookAccent };

  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        bottom: 64, // reserved bottom band
        transform: "translateX(-50%)",
        maxWidth: 1480,
        padding: "16px 34px",
        borderRadius: look.borderRadius,
        background: look.background,
        boxShadow: look.boxShadow,
        textAlign: "center",
        fontFamily: def ? ANTIDOTE_FONT : SKIN_FONT[skin.font],
        fontWeight: 700,
        fontSize: 46,
        lineHeight: 1.18,
        color: look.color,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: "0 14px",
      }}
    >
      {words.map((w, i) => {
        const on = w.s >= 0 && frame >= w.s && frame <= w.e;
        return (
          <span key={i} style={{ color: on ? look.on : look.color, transition: "none" }}>
            {w.w}
          </span>
        );
      })}
    </div>
  );
};
