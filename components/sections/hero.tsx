import Image from "next/image";
import { ArrowDownRight, Download } from "lucide-react";
import { HeroBackdrop } from "@/components/3d/hero-backdrop";
import { FluentEmoji } from "@/components/sections/fluent-emoji";
import { Magnetic } from "@/components/sections/magnetic";
import { SocialLinks } from "@/components/sections/social-links";
import { SplitName } from "@/components/sections/split-name";
import { TypedRole } from "@/components/sections/typed-role";
import { getAvatarUrl, heroShapeClass } from "@/lib/avatar";
import { parseStorageUrl } from "@/lib/storage";
import type { Profile } from "@/lib/types";

/** Our storage links accept `?download=name` to save the file instead of opening it. */
function resumeLink(profile: Profile): string | null {
  if (!profile.resume_url) return null;
  if (!parseStorageUrl(profile.resume_url)) return profile.resume_url;
  const filename = `${profile.name.trim().replace(/\s+/g, "-")}-resume.pdf`;
  return `${profile.resume_url}?download=${encodeURIComponent(filename)}`;
}

export function Hero({ profile }: { profile: Profile }) {
  const resume = resumeLink(profile);
  // Size the name from its longest word (a letter is about 0.55em wide), so the word
  // always fits its line and a two-word name stays on two lines.
  const longestWord = Math.max(...profile.name.split(/\s+/).map((word) => word.length));
  const nameSize = `clamp(2.25rem, ${Math.min(13, 88 / (longestWord * 0.55)).toFixed(2)}vw, 7rem)`;

  return (
    // select-none: dragging across the hero (it's full of buttons and animation) never highlights text.
    <section id="home" className="aurora relative flex min-h-svh items-center overflow-hidden select-none">
      <HeroBackdrop scene={profile.hero_3d !== false} />
      <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-5 pt-28 pb-16 sm:px-8 lg:grid-cols-[1fr_auto]">
        <div className="order-2 min-w-0 space-y-7 lg:order-1">
          {profile.status_text && (
            <p className="glass inline-flex max-w-full items-center gap-2.5 rounded-full px-4 py-1.5 text-sm font-medium">
              <span aria-hidden className="relative flex size-2.5 shrink-0">
                <span className="absolute inset-0 animate-ping rounded-full bg-emerald-500/70" />
                <span className="relative size-2.5 rounded-full bg-emerald-500" />
              </span>
              <span className="truncate">{profile.status_text}</span>
            </p>
          )}
          <h1 style={{ fontSize: nameSize }} className="leading-[0.9] font-extrabold tracking-[-0.04em]">
            <SplitName text={profile.name} />
          </h1>
          <div className="space-y-3">
            {profile.role && (
              <TypedRole text={profile.role} className="font-heading text-2xl font-semibold text-accent-ink sm:text-3xl" />
            )}
            {profile.tagline && (
              <p className="max-w-xl text-lg text-pretty text-muted-foreground">{profile.tagline}</p>
            )}
          </div>
          <div className="flex flex-wrap gap-3">
            <Magnetic>
              <a
                href="#contact"
                className="inline-flex h-13 items-center gap-2 rounded-full bg-primary px-7 font-semibold text-primary-foreground shadow-xl shadow-primary/30"
              >
                Contact me <ArrowDownRight aria-hidden className="size-5" />
              </a>
            </Magnetic>
            {resume && (
              <Magnetic>
                <a
                  href={resume}
                  target="_blank"
                  rel="noreferrer"
                  className="glass inline-flex h-13 items-center gap-2 rounded-full px-7 font-semibold"
                >
                  <Download aria-hidden className="size-5" /> Download Resume
                </a>
              </Magnetic>
            )}
          </div>
          <SocialLinks socials={profile.socials} />
        </div>

        <div className="order-1 justify-self-start lg:order-2 lg:justify-self-end">
          <div
            className={`relative size-36 border-4 border-background bg-brand-soft shadow-2xl sm:size-52 lg:size-72 ${heroShapeClass(profile.avatar_shape)}`}
          >
            <Image
              src={getAvatarUrl(profile, 576)}
              alt={`Avatar of ${profile.name}`}
              fill
              priority
              unoptimized={!parseStorageUrl(profile.photo_url) || profile.avatar_style !== "photo"}
              sizes="(min-width: 1024px) 18rem, 13rem"
              className="rounded-[inherit] object-cover"
            />
            <span
              className="absolute -right-4 -bottom-4 block size-16 lg:-right-6 lg:-bottom-6 lg:size-24"
              style={{ animation: "sticker-bounce 2.4s ease-in-out infinite" }}
            >
              <FluentEmoji
                folder="Waving hand"
                file="Default/3D/waving_hand_3d_default.png"
                fallback="👋"
                className="size-full"
              />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
