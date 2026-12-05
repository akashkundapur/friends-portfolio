import { getAvatarUrl, smallShapeClass } from "@/lib/avatar";
import { accentToCssVars } from "@/lib/theme/accent";
import type { Profile } from "@/lib/types";

/** A miniature of the public hero, re-themed live as the owner tries colours. */
export function PortfolioPreview({ profile }: { profile: Profile }) {
  const valid = /^#[0-9a-f]{6}$/i.test(profile.accent_color);
  const vars = accentToCssVars(valid ? profile.accent_color : "#7c5cff");

  return (
    <figure className="space-y-2">
      <figcaption className="text-sm font-medium">Live preview</figcaption>
      <div
        aria-hidden
        style={vars}
        className={`${profile.theme} aurora relative overflow-hidden rounded-3xl border bg-background p-6 text-center text-foreground`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={getAvatarUrl(profile, 160)}
          alt=""
          className={`mx-auto size-20 border-2 border-primary bg-card object-cover ${smallShapeClass(profile.avatar_shape)}`}
        />
        {profile.status_text && (
          <p className="glass mx-auto mt-3 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium">
            <span className="size-2 rounded-full bg-emerald-500" /> {profile.status_text}
          </p>
        )}
        <p className="mt-3 text-2xl font-bold tracking-tight">{profile.name || "Your Name"}</p>
        <p className="font-medium text-accent-ink">{profile.role}</p>
        <p className="mx-auto mt-2 max-w-xs text-sm text-muted-foreground">{profile.tagline}</p>
        <div className="mt-4 flex justify-center gap-2 text-sm font-medium">
          <span className="rounded-full bg-primary px-4 py-1.5 text-primary-foreground">Contact me</span>
          <span className="glass rounded-full px-4 py-1.5">Resume</span>
        </div>
        <div className="mt-5 flex justify-center gap-2">
          {profile.skills_style === "bento" ? (
            [90, 70, 55].map((level) => (
              <span
                key={level}
                className="size-12 rounded-full"
                style={{
                  background: `radial-gradient(closest-side, var(--card) 70%, transparent 72%), conic-gradient(var(--primary) ${level}%, var(--muted) 0)`,
                }}
              />
            ))
          ) : (
            <span className="relative grid h-12 w-40 place-items-center text-xs">
              <span className="absolute top-0 left-6 opacity-50">React</span>
              <span className="text-base font-bold text-accent-ink">TypeScript</span>
              <span className="absolute right-4 bottom-0 opacity-70">Node</span>
            </span>
          )}
        </div>
      </div>
    </figure>
  );
}
