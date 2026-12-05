import { ImageResponse } from "next/og";
import { getPublicProfile } from "@/lib/data/portfolio";
import { DISPLAY_FONT_NAME, loadDisplayFont } from "@/app/og-font";
import { darken, describe, displayName, loadAvatarForImage } from "@/lib/seo";
import { accentToCssVars } from "@/lib/theme/accent";

export const alt = "Portfolio preview";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
// Rebuilt at most hourly; saving in the dashboard also refreshes it.
export const revalidate = 3600;

/** The picture people see when this site's link is shared: name, role, avatar, in the owner's colour. */
export default async function OpenGraphImage() {
  const profile = await getPublicProfile();
  const accent = profile?.accent_color ?? "#7c5cff";
  const name = displayName(profile);
  const initial = name.charAt(0).toUpperCase();
  const avatar = profile ? await loadAvatarForImage(profile) : null;
  const tagline = describe(profile);
  const onAccent = accentToCssVars(accent)["--primary-foreground"];
  const font = await loadDisplayFont();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "72px 80px",
          color: "#f4f3f8",
          background: `radial-gradient(circle at 88% 12%, ${accent}aa, transparent 50%), radial-gradient(circle at 10% 100%, ${darken(accent, 0.45)}88, transparent 45%), #09090d`,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 700 }}>
          <div style={{ display: "flex", width: 84, height: 10, borderRadius: 5, background: accent, marginBottom: 36 }} />
          <div style={{ display: "flex", fontFamily: DISPLAY_FONT_NAME, fontSize: name.length > 18 ? 76 : 96, fontWeight: 800, lineHeight: 1.02, letterSpacing: -2 }}>
            {name}
          </div>
          {profile?.role ? (
            <div style={{ display: "flex", fontFamily: DISPLAY_FONT_NAME, fontSize: 40, fontWeight: 800, marginTop: 22, color: accent }}>{profile.role}</div>
          ) : null}
          <div style={{ display: "flex", fontSize: 28, marginTop: 24, color: "#a9a6b8", lineHeight: 1.35 }}>{tagline}</div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 300,
            height: 300,
            borderRadius: 72,
            background: darken(accent, 0.55),
            border: `6px solid ${accent}`,
          }}
        >
          {avatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={avatar} width={260} height={260} alt="" style={{ borderRadius: 52 }} />
          ) : (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 220, height: 220, borderRadius: 110, background: accent, color: onAccent, fontFamily: DISPLAY_FONT_NAME, fontSize: 130, fontWeight: 800 }}>
              {initial}
            </div>
          )}
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: DISPLAY_FONT_NAME, data: font, weight: 800, style: "normal" }] },
  );
}
