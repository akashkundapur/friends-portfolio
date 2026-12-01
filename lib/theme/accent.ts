/**
 * Turns the owner's one accent colour into the CSS variables that theme the whole site.
 * Used by the public layout and by the dashboard's live preview.
 */
export type AccentVars = Record<`--${string}`, string>;

export function accentToCssVars(hex: string): AccentVars {
  return {
    "--primary": hex,
    "--primary-foreground": "#ffffff",
    "--ring": hex,
  };
}
