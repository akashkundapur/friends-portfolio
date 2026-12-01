/**
 * Turns the owner's one accent colour into the CSS variables that theme the whole site.
 * Used by the public layout and by the dashboard's live preview.
 *
 * Variables app/globals.css reads:
 *   --brand               the accent itself (buttons, rings, glows)
 *   --primary-foreground  text drawn on top of the accent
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

export function accentToCssVars(hex: string): AccentVars {
  // TODO(you): hand-off #1. White text is unreadable on light accents such as amber.
  // Use hexToRgb(hex) to choose a text colour with enough contrast.
  return {
    "--brand": hex,
    "--primary-foreground": "#ffffff",
  };
}
