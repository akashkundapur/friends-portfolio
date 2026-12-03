"use client";

import { useState } from "react";

const BASE = "https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@main/assets";

/**
 * Microsoft's 3D Fluent emoji, loaded from a free CDN. If it can't be reached the ordinary
 * emoji shows instead, so there is never a broken picture.
 */
export function FluentEmoji({
  folder,
  file,
  fallback,
  className = "",
}: {
  /** Folder name in the Fluent repository, e.g. "Waving hand". */
  folder: string;
  /** Path inside that folder: "3D/rocket_3d.png", or "Default/3D/waving_hand_3d_default.png" for emoji with skin tones. */
  file: string;
  fallback: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span aria-hidden className={`grid place-items-center text-[3.5em] leading-none ${className}`}>
        {fallback}
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`${BASE}/${encodeURIComponent(folder)}/${file}`}
      alt=""
      aria-hidden
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className={`object-contain drop-shadow-xl ${className}`}
    />
  );
}
