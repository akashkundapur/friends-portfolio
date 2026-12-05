/** Shared by the header button, the loader and the menu itself. Kept tiny so importing it never pulls the menu in. */
export const OPEN_PALETTE_EVENT = "open-command-palette";

export type PaletteProps = {
  sections: { id: string; label: string }[];
  resumeUrl: string | null;
  email: string;
  github: string | null;
  linkedin: string | null;
  x: string | null;
};
