/**
 * Turns the owner's one accent colour into the CSS variables that theme the whole site.
 * Used by the public layout and by the dashboard's live preview.
 *
 * Variables app/globals.css reads:
 *   --brand               the accent itself (rings, glows, gradients)
 *   --primary             button fill (the accent, deepened if white text needs it)
 *   --primary-foreground  text drawn on top of --primary
 * Optional (globals.css already derives these; returning one overrides it in both themes):
 *   --brand-2             second colour for gradients and the 3D scene
 *   --brand-soft          faint accent fill behind chips and icons
 */
export type AccentVars = Record<`--${string}`, string>;

/** "#7c5cff" → [124, 92, 255] */
export function hexToRgb(hex: string): [number, number, number] {
  const value = Number.parseInt(hex.replace("#", ""), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

/** How bright a colour looks to the eye, from 0 (black) to 1 (white). WCAG's formula. */
function luminance(rgb: [number, number, number]): number {
  const [r, g, b] = rgb.map((channel) => {
    const c = channel / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

const contrastWithWhite = (rgb: [number, number, number]) => 1.05 / (luminance(rgb) + 0.05);

const toHex = (rgb: [number, number, number]) =>
  `#${rgb.map((c) => c.toString(16).padStart(2, "0")).join("")}`;

/** Darkest text we use on light accents. */
const INK = "#14121f";
/** WCAG's minimum contrast for normal-sized text. */
const READABLE = 4.5;
/** At or above this, white text is only slightly short, so deepen the button instead. */
const NEARLY_READABLE = 3.3;

export function accentToCssVars(hex: string): AccentVars {
  let fill = hexToRgb(hex);

  // Light accents (amber, green, teal): keep the colour and write on it in dark ink.
  if (contrastWithWhite(fill) < NEARLY_READABLE) {
    return { "--brand": hex, "--primary": hex, "--primary-foreground": INK };
  }

  // Mid and deep accents (violet, blue): keep white text, and darken only the button
  // fill in small steps until it passes. Glows still use the exact chosen colour.
  while (contrastWithWhite(fill) < READABLE) {
    fill = fill.map((c) => Math.floor(c * 0.97)) as [number, number, number];
  }
  return { "--brand": hex, "--primary": toHex(fill), "--primary-foreground": "#ffffff" };
}
