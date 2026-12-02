/**
 * dnaFonts.ts — Phase 5a BookVisualDNA (scripts/lib/visual-dna.js MEDIA): the type families a medium can name, loaded
 * on demand (Google Fonts through @remotion/google-fonts; a render waits for the font — no fallback flash).
 * Only a family a book's DNA names is loaded; a book without DNA loads nothing new.
 */
import { loadFont as cormorant } from "@remotion/google-fonts/CormorantGaramond";
import { loadFont as workSans } from "@remotion/google-fonts/WorkSans";
import { loadFont as ebGaramond } from "@remotion/google-fonts/EBGaramond";
import { loadFont as lora } from "@remotion/google-fonts/Lora";
import { loadFont as archivoBlack } from "@remotion/google-fonts/ArchivoBlack";
import { loadFont as spaceGrotesk } from "@remotion/google-fonts/SpaceGrotesk";
import { loadFont as fraunces } from "@remotion/google-fonts/Fraunces";
import { loadFont as dmSerif } from "@remotion/google-fonts/DMSerifDisplay";
import { loadFont as crimson } from "@remotion/google-fonts/CrimsonPro";
import { loadFont as bebas } from "@remotion/google-fonts/BebasNeue";
import { loadFont as josefin } from "@remotion/google-fonts/JosefinSans";
import { loadFont as inter } from "@remotion/google-fonts/Inter";
import { loadFont as plexMono } from "@remotion/google-fonts/IBMPlexMono";
import { loadFont as anton } from "@remotion/google-fonts/Anton";
import { loadFont as baskerville } from "@remotion/google-fonts/LibreBaskerville";
import { loadFont as syne } from "@remotion/google-fonts/Syne";
import { loadFont as specialElite } from "@remotion/google-fonts/SpecialElite";

type Loader = () => unknown;
const LOADERS: Record<string, Loader> = {
  "Cormorant Garamond": () => cormorant("normal", { weights: ["500", "700"], subsets: ["latin"] }),
  "Work Sans": () => workSans("normal", { weights: ["500", "700"], subsets: ["latin"] }),
  "EB Garamond": () => ebGaramond("normal", { weights: ["500", "700"], subsets: ["latin"] }),
  Lora: () => lora("normal", { weights: ["500", "700"], subsets: ["latin"] }),
  "Archivo Black": () => archivoBlack("normal", { weights: ["400"], subsets: ["latin"] }),
  "Space Grotesk": () => spaceGrotesk("normal", { weights: ["500", "700"], subsets: ["latin"] }),
  Fraunces: () => fraunces("normal", { weights: ["600", "800"], subsets: ["latin"] }),
  "DM Serif Display": () => dmSerif("normal", { weights: ["400"], subsets: ["latin"] }),
  "Crimson Pro": () => crimson("normal", { weights: ["500", "700"], subsets: ["latin"] }),
  "Bebas Neue": () => bebas("normal", { weights: ["400"], subsets: ["latin"] }),
  "Josefin Sans": () => josefin("normal", { weights: ["600", "700"], subsets: ["latin"] }),
  Inter: () => inter("normal", { weights: ["500", "700"], subsets: ["latin"] }),
  "IBM Plex Mono": () => plexMono("normal", { weights: ["500", "700"], subsets: ["latin"] }),
  Anton: () => anton("normal", { weights: ["400"], subsets: ["latin"] }),
  "Libre Baskerville": () => baskerville("normal", { weights: ["400", "700"], subsets: ["latin"] }),
  Syne: () => syne("normal", { weights: ["600", "800"], subsets: ["latin"] }),
  "Special Elite": () => specialElite("normal", { weights: ["400"], subsets: ["latin"] }),
};
const loaded = new Set<string>();

/** the family name inside a CSS font value ('"Bebas Neue", sans-serif' → Bebas Neue) */
export const familyOf = (css?: string | null): string | null => {
  if (!css) return null;
  const m = String(css).match(/^\s*["']?([^"',]+)["']?/);
  return m ? m[1].trim() : null;
};

/** load the DNA's display / body families once (no-op for any other font) */
export function ensureDnaFonts(fontDisplay?: string | null, fontBody?: string | null): void {
  for (const f of [familyOf(fontDisplay), familyOf(fontBody)]) {
    if (!f || loaded.has(f) || !LOADERS[f]) continue;
    loaded.add(f);
    try { LOADERS[f](); } catch { /* a font that cannot load falls back to the stack */ }
  }
}

export const DNA_FONT_FAMILIES = Object.keys(LOADERS);
