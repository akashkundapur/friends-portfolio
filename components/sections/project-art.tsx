"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { projectImage, SCREENSHOT_WIDTH } from "@/lib/projects";
import { parseStorageUrl } from "@/lib/storage";
import type { Project } from "@/lib/types";

const MAX_RETRIES = 4;
const RETRY_DELAY_MS = 6000;

/** Generated cover art. A stable angle per project, so covers differ but never jump around. */
function Cover({ project }: { project: Project }) {
  const angle = [...project.id].reduce((sum, char) => sum + char.charCodeAt(0), 0) % 360;

  return (
    <span
      aria-hidden
      className="absolute inset-0 grid place-items-center overflow-hidden"
      style={{
        background: `conic-gradient(from ${angle}deg at 70% 30%, var(--brand), var(--brand-2), color-mix(in oklab, var(--brand) 35%, #000), var(--brand))`,
      }}
    >
      <span className="font-heading text-7xl font-extrabold text-white/85 mix-blend-overlay">
        {project.title.slice(0, 2)}
      </span>
    </span>
  );
}

/**
 * A project's picture over generated cover art. The art stays visible while a screenshot
 * is still being made, and if the picture can't be loaded at all.
 */
export function ProjectArt({ project, sizes }: { project: Project; sizes: string }) {
  const picture = projectImage(project);
  const [status, setStatus] = useState<"loading" | "pending" | "ready" | "broken">("loading");
  const [attempt, setAttempt] = useState(0);

  // The screenshot service sent its placeholder: ask again shortly.
  useEffect(() => {
    if (status !== "pending" || attempt >= MAX_RETRIES) return;
    const timer = setTimeout(() => {
      setAttempt((value) => value + 1);
      setStatus("loading");
    }, RETRY_DELAY_MS);
    return () => clearTimeout(timer);
  }, [status, attempt]);

  const source =
    picture && attempt > 0 ? `${picture.src}&retry=${attempt}` : (picture?.src ?? null);

  return (
    <>
      <Cover project={project} />
      {source && status !== "broken" && (
        <Image
          key={source}
          src={source}
          alt=""
          fill
          sizes={sizes}
          // Only files in our own storage go through the optimizer. Screenshots are served
          // directly so a placeholder never gets cached.
          unoptimized={!parseStorageUrl(source)}
          onLoad={(event) => {
            const small = event.currentTarget.naturalWidth < SCREENSHOT_WIDTH / 2;
            setStatus(picture?.isScreenshot && small ? "pending" : "ready");
          }}
          onError={() => setStatus("broken")}
          className={`object-cover object-top transition-opacity duration-500 ${
            // Uploaded pictures show at once; screenshots wait until they are real.
            picture?.isScreenshot && status !== "ready" ? "opacity-0" : "opacity-100"
          }`}
        />
      )}
    </>
  );
}
