"use client";

import { Camera, Shuffle } from "lucide-react";
import { ImageUploader } from "@/components/dashboard/image-uploader";
import { useAction } from "@/components/dashboard/use-action";
import { Button } from "@/components/ui/button";
import { setProfileFile } from "@/lib/actions/profile";
import { AVATAR_STYLE_LABELS, dicebearUrl } from "@/lib/avatar";
import type { AvatarStyle } from "@/lib/types";

const GENERATED = Object.keys(AVATAR_STYLE_LABELS) as Exclude<AvatarStyle, "photo">[];

/** Choose a cartoon avatar (and shuffle it) or upload a photo. */
export function AvatarPicker({
  style,
  seed,
  photoUrl,
  onStyle,
  onSeed,
}: {
  style: AvatarStyle;
  seed: string;
  photoUrl: string | null;
  onStyle: (style: AvatarStyle) => void;
  onSeed: (seed: string) => void;
}) {
  const { run } = useAction();

  const optionClass = (active: boolean) =>
    `flex flex-col items-center gap-2 rounded-2xl border p-3 text-sm transition ${
      active ? "border-primary bg-primary/10 ring-2 ring-primary" : "hover:bg-muted"
    }`;

  return (
    <div className="space-y-4">
      <div role="radiogroup" aria-label="Avatar style" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {GENERATED.map((option) => (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={style === option}
            onClick={() => onStyle(option)}
            className={optionClass(style === option)}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={dicebearUrl(option, seed, 128)} alt="" width={64} height={64} className="size-16" />
            {AVATAR_STYLE_LABELS[option]}
          </button>
        ))}
        {photoUrl && (
          <button
            type="button"
            role="radio"
            aria-checked={style === "photo"}
            onClick={() => onStyle("photo")}
            className={optionClass(style === "photo")}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photoUrl} alt="" width={64} height={64} className="size-16 rounded-full object-cover" />
            My photo
          </button>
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
            run(() => setProfileFile("photo_url", url), () => onStyle(url ? "photo" : "adventurer"))
          }
        />
      </div>
    </div>
  );
}
