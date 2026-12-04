/**
 * The bio box is plain text with one simple rule: a line that starts with "- " (or "* " or "• ")
 * is a bullet point. Everything else is normal text, and a blank line starts a new block.
 */
export type BioBlock = { type: "text"; text: string } | { type: "bullets"; items: string[] };

/** Recommended sizes shown in the dashboard. The hard limit is BIO_MAX in lib/schemas.ts. */
export const BIO_SOFT_LIMIT = 600;

const BULLET = /^\s*[-*•–]\s+(\S.*)$/;

export function parseBio(bio: string): BioBlock[] {
  const blocks: BioBlock[] = [];
  let text: string[] = [];
  let items: string[] = [];

  const flushText = () => {
    if (text.length) blocks.push({ type: "text", text: text.join("\n") });
    text = [];
  };
  const flushItems = () => {
    if (items.length) blocks.push({ type: "bullets", items });
    items = [];
  };

  for (const raw of bio.split(/\r?\n/)) {
    const bullet = BULLET.exec(raw);
    if (bullet) {
      flushText();
      items.push(bullet[1].trim());
    } else if (raw.trim() === "") {
      flushText();
      flushItems();
    } else {
      flushItems();
      text.push(raw.trim());
    }
  }
  flushText();
  flushItems();
  return blocks;
}

/** The bio as running text with no bullet markers, for search results and link previews. */
export function bioPlainText(bio: string): string {
  const pieces = parseBio(bio).flatMap((block) => (block.type === "text" ? block.text.split("\n") : block.items));
  return pieces
    .map((piece, index) => (index < pieces.length - 1 && !/[.!?…]$/.test(piece) ? `${piece}.` : piece))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}
