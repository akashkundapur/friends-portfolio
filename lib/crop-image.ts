export type CropArea = { x: number; y: number; width: number; height: number };

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("That image couldn't be opened."));
    image.src = src;
  });
}

const toBlob = (canvas: HTMLCanvasElement, type: string, quality: number) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));

/** Cuts out the selected area, shrinks it, and compresses it to fit under `maxBytes`. */
export async function cropImage(
  src: string,
  area: CropArea,
  maxWidth: number,
  maxBytes: number,
): Promise<Blob> {
  const image = await loadImage(src);
  const scale = Math.min(1, maxWidth / area.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(area.width * scale);
  canvas.height = Math.round(area.height * scale);

  const context = canvas.getContext("2d");
  if (!context) throw new Error("Your browser couldn't process the image.");
  context.drawImage(
    image,
    area.x, area.y, area.width, area.height,
    0, 0, canvas.width, canvas.height,
  );

  for (const quality of [0.9, 0.8, 0.65, 0.5]) {
    let blob = await toBlob(canvas, "image/webp", quality);
    // Some browsers can't write WebP and silently return a PNG: use JPEG there.
    if (blob && blob.type !== "image/webp") blob = await toBlob(canvas, "image/jpeg", quality);
    if (blob && blob.size <= maxBytes) return blob;
  }
  throw new Error("That image is too detailed to compress. Try a smaller one.");
}
