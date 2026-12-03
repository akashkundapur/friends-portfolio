import { ImageResponse } from "next/og";
import { getPublicProfile } from "@/lib/data/portfolio";
import { DISPLAY_FONT_NAME, loadDisplayFont } from "@/app/og-font";
import { displayName } from "@/lib/seo";
import { accentToCssVars } from "@/lib/theme/accent";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";
export const revalidate = 3600;

/** The browser-tab icon: the owner's initial on their accent colour. */
export default async function Icon() {
  const profile = await getPublicProfile();
  const accent = profile?.accent_color ?? "#7c5cff";
  const font = await loadDisplayFont();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 16,
          background: accent,
          color: accentToCssVars(accent)["--primary-foreground"],
          fontFamily: DISPLAY_FONT_NAME,
          fontSize: 42,
          fontWeight: 800,
        }}
      >
        {displayName(profile).charAt(0).toUpperCase()}
      </div>
    ),
    { ...size, fonts: [{ name: DISPLAY_FONT_NAME, data: font, weight: 800, style: "normal" }] },
  );
}
