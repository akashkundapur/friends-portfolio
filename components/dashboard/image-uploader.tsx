"use client";

import { useRef, useState } from "react";
import Cropper from "react-easy-crop";
import { ImageUp, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";
import { cropImage, type CropArea } from "@/lib/crop-image";
import { BUCKETS, type Bucket } from "@/lib/storage";
import { uploadToStorage } from "@/lib/upload";

type Props = {
  bucket: Extract<Bucket, "avatars" | "project-images">;
  value: string | null | undefined;
  /** Called with the new public link, or null when removed. */
  onChange: (url: string | null) => void;
  aspect: number;
  maxWidth: number;
  round?: boolean;
  label: string;
};

/** Pick a picture, crop it, upload it. Shows the current one with change/remove buttons. */
export function ImageUploader({ bucket, value, onChange, aspect, maxWidth, round, label }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [source, setSource] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [area, setArea] = useState<CropArea | null>(null);
  const [busy, setBusy] = useState(false);

  const close = () => {
    if (source) URL.revokeObjectURL(source);
    setSource(null);
    setZoom(1);
    setCrop({ x: 0, y: 0 });
    if (input.current) input.current.value = "";
  };

  const upload = async () => {
    if (!source || !area) return;
    setBusy(true);
    try {
      const blob = await cropImage(source, area, maxWidth, BUCKETS[bucket].maxBytes);
      onChange(await uploadToStorage(bucket, blob));
      close();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      {value && (
        // A plain <img>: this is a small preview of a just-uploaded file.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={value}
          alt={`Current ${label}`}
          className={`h-20 border object-cover ${round ? "w-20 rounded-full" : "w-32 rounded-xl"}`}
        />
      )}
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) setSource(URL.createObjectURL(file));
        }}
      />
      <Button type="button" variant="outline" onClick={() => input.current?.click()}>
        <ImageUp aria-hidden /> {value ? `Change ${label}` : `Upload ${label}`}
      </Button>
      {value && (
        <Button type="button" variant="ghost" onClick={() => onChange(null)}>
          <Trash2 aria-hidden /> Remove
        </Button>
      )}

      <Dialog open={source !== null} onOpenChange={(open) => !open && !busy && close()}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Crop your {label}</DialogTitle>
            <DialogDescription>Drag to move. Use the slider to zoom.</DialogDescription>
          </DialogHeader>
          <div className="relative h-72 overflow-hidden rounded-xl bg-muted">
            {source && (
              <Cropper
                image={source}
                crop={crop}
                zoom={zoom}
                aspect={aspect}
                cropShape={round ? "round" : "rect"}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={(_, pixels) => setArea(pixels)}
              />
            )}
          </div>
          <Slider
            aria-label="Zoom"
            min={1}
            max={3}
            step={0.05}
            value={[zoom]}
            onValueChange={([value]) => setZoom(value)}
          />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={close} disabled={busy}>
              Cancel
            </Button>
            <Button type="button" onClick={upload} disabled={busy || !area}>
              {busy && <Loader2 aria-hidden className="animate-spin" />}
              {busy ? "Uploading…" : "Use this"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
