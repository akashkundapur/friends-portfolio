import { readFile } from "node:fs/promises";
import { join } from "node:path";

/**
 * The site's display font, for the generated share image and favicon. The image generator
 * only knows a plain font, so we hand it the same bold one the website uses.
 * (Bricolage Grotesque, SIL Open Font License: see app/fonts/LICENSE-Bricolage-Grotesque.txt.)
 *
 * Read with a path built from process.cwd() and a plain string: that exact pattern is what
 * lets Vercel notice the file and include it with the deployed function.
 */
export async function loadDisplayFont(): Promise<ArrayBuffer> {
  const file = await readFile(join(process.cwd(), "app/fonts/bricolage-grotesque-800.woff"));
  return file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength) as ArrayBuffer;
}

export const DISPLAY_FONT_NAME = "Bricolage Grotesque";
