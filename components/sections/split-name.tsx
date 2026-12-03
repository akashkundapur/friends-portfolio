import type { CSSProperties } from "react";

/** The name as words that rise out of a mask. Plain text for search engines and screen readers. */
export function SplitName({ text }: { text: string }) {
  const words = text.trim().split(/\s+/);

  return (
    <>
      {words.map((word, index) => (
        <span key={index}>
          <span className="reveal-word" style={{ "--i": index } as CSSProperties}>
            <span>{word}</span>
          </span>
          {index < words.length - 1 ? " " : null}
        </span>
      ))}
    </>
  );
}
