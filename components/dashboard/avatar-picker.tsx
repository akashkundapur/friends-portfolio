"use client";

import { Camera, Shuffle } from "lucide-react";
import { ImageUploader } from "@/components/dashboard/image-uploader";
import { useAction } from "@/components/dashboard/use-action";
import { Button } from "@/components/ui/button";
import { setProfileFile } from "@/lib/actions/profile";
import {
  AVATAR_BACKGROUNDS,
  AVATAR_GROUPS,
  AVATAR_SHAPES,
  DEFAULT_AVATAR_STYLE,
  dicebearUrl,
  resolveAvatarBackground,
  smallShapeClass,
} from "@/lib/avatar";
import type { AvatarShape, AvatarStyle } from "@/lib/types";

const optionClass = (active: boolean) =>
  `flex flex-col items-center gap-1.5 rounded-2xl border p-2.5 text-center text-xs transition sm:text-sm ${
    active ? "border-primary bg-primary/10 ring-2 ring-primary" : "hover:bg-muted"
  }`;

/**
 * Choose a cartoon avatar (and shuffle it), its background and frame, or upload a photo.
 * Background and shape are optional so the short onboarding wizard can reuse this.
 */
export function AvatarPicker({
  style,
  seed,
  photoUrl,
  accent,
  background,
  shape,
  onStyle,
  onSeed,
  onBackground,
  onShape,
}: {
  style: AvatarStyle;
  seed: string;
  photoUrl: string | null;
  accent?: string;
  background?: string;
  shape?: AvatarShape;
  onStyle: (style: AvatarStyle) => void;
  onSeed: (seed: string) => void;
  onBackground?: (background: string) => void;
  onShape?: (shape: AvatarShape) => void;
}) {
  const { run } = useAction();
  const previewBg = resolveAvatarBackground(background, accent);
  const frame = smallShapeClass(shape);

  return (
    <div className="space-y-5">
      <div className="space-y-4">
        {AVATAR_GROUPS.map((group) => (
          <div key={group.label} className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground" id={`avatar-group-${group.label}`}>
              {group.label}
            </p>
            <div
              role="radiogroup"
              aria-labelledby={`avatar-group-${group.label}`}
              className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-5"
            >
              {Object.entries(group.styles).map(([option, label]) => (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={style === option}
                  onClick={() => onStyle(option)}
                  className={optionClass(style === option)}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={dicebearUrl(option, seed, 128, "svg", previewBg)}
                    alt=""
                    width={64}
                    height={64}
                    loading="lazy"
                    decoding="async"
                    className={`size-14 sm:size-16 ${frame}`}
                  />
                  {label}
                </button>
              ))}
            </div>
          </div>
        ))}

        {photoUrl && (
          <div role="radiogroup" aria-label="Your photo" className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-5">
            <button
              type="button"
              role="radio"
              aria-checked={style === "photo"}
              onClick={() => onStyle("photo")}
              className={optionClass(style === "photo")}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photoUrl} alt="" width={64} height={64} className={`size-14 object-cover sm:size-16 ${frame}`} />
              My photo
            </button>
          </div>
        )}
      </div>

      <Button
        type="button"
        variant="outline"
        disabled={style === "photo"}
        onClick={() => onSeed(crypto.randomUUID().slice(0, 8))}
      >
        <Shuffle aria-hidden /> Shuffle face
      </Button>

      {onBackground && (
        <div className="space-y-2">
          <p className="text-sm font-medium" id="avatar-bg-label">
            Background behind the face
          </p>
          <div role="radiogroup" aria-labelledby="avatar-bg-label" className="flex flex-wrap gap-2">
            {AVATAR_BACKGROUNDS.map(({ value, label }) => {
              const colour = value === "accent" ? accent : value;
              const active = (background ?? "") === value;
              return (
                <button
                  key={value || "none"}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  aria-label={label}
                  title={label}
                  onClick={() => onBackground(value)}
                  className={`grid size-11 place-items-center rounded-full border-2 text-xs font-semibold transition ${
                    active ? "border-primary ring-2 ring-primary" : "border-border hover:scale-105"
                  }`}
                  style={colour ? { background: colour } : undefined}
                >
                  {!colour && <span aria-hidden>✕</span>}
                  {value === "accent" && <span aria-hidden className="text-[0.65rem] text-white mix-blend-difference">A</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {onShape && (
        <div className="space-y-2">
          <p className="text-sm font-medium" id="avatar-shape-label">
            Frame on your site
          </p>
          <div role="radiogroup" aria-labelledby="avatar-shape-label" className="grid grid-cols-3 gap-2">
            {AVATAR_SHAPES.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={shape === value}
                onClick={() => onShape(value)}
                className={optionClass(shape === value)}
              >
                <span aria-hidden className={`size-9 border-2 border-current ${smallShapeClass(value)}`} />
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-2 rounded-2xl border border-dashed p-4">
        <p className="flex items-center gap-2 text-sm font-medium">
          <Camera aria-hidden className="size-4" /> Or use your own photo
        </p>
        <ImageUploader
          bucket="avatars"
          label="photo"
          aspect={1}
          maxWidth={640}
          round
          value={photoUrl}
          onChange={(url) =>
            // Saved right away; the rest of this form still needs the Save button.
            run(() => setProfileFile("photo_url", url), () => onStyle(url ? "photo" : DEFAULT_AVATAR_STYLE))
          }
        />
      </div>
    </div>
  );
}
