/**
 * Reads a CSS colour variable as "#rrggbb", which three.js understands. Variables like
 * --brand-2 are color-mix() expressions the browser resolves, so we let it paint one pixel
 * and read that back instead of parsing the text ourselves.
 */
export function cssVarToHex(name: string, fallback: string): string {
  try {
    const probe = document.createElement("span");
    probe.style.color = `var(${name})`;
    probe.style.display = "none";
    document.documentElement.appendChild(probe);
    const resolved = getComputedStyle(probe).color;
    probe.remove();

    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return fallback;

    context.fillStyle = "#000000";
    context.fillStyle = resolved;
    context.fillRect(0, 0, 1, 1);
    const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
    return `#${[r, g, b].map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
  } catch {
    return fallback;
  }
}
