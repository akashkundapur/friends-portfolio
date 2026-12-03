import type { CSSProperties } from "react";

/** The role, typed out with CSS only: the full text is in the page from the start. */
export function TypedRole({ text, className = "" }: { text: string; className?: string }) {
  const chars = Math.min(text.length, 40);
  const style = {
    "--chars": chars,
    // Longer roles type a little faster, so the line never takes more than ~2.4 seconds.
    "--type-ms": `${Math.min(text.length * 55, 2400)}ms`,
  } as CSSProperties;

  return (
    <p className={className}>
      <span className="typed" style={style}>
        {text}
      </span>
    </p>
  );
}
