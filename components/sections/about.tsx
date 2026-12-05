import { MapPin } from "lucide-react";
import { CountUp } from "@/components/sections/count-up";
import { FlipCard } from "@/components/sections/flip-card";
import { Reveal } from "@/components/sections/reveal";
import { parseBio } from "@/lib/bio";
import { Section } from "@/components/sections/section";
import type { Profile } from "@/lib/types";

export type Stat = { label: string; value: number; /** Show a "+" after the number, as in 4+. */ plus?: boolean };

/** Normal paragraphs, plus "- " lines as bullet points. */
function Bio({ text }: { text: string }) {
  return (
    <div className="max-w-xl space-y-5">
      {parseBio(text).map((block, index) =>
        block.type === "text" ? (
          <p key={index} className="text-xl leading-relaxed text-pretty whitespace-pre-line sm:text-2xl">
            {block.text}
          </p>
        ) : (
          <ul key={index} className="space-y-3 text-lg leading-snug sm:text-xl">
            {block.items.map((item, i) => (
              <li key={i} className="flex gap-3">
                <span aria-hidden className="mt-[0.47em] size-2 shrink-0 rounded-full bg-primary" />
                <span className="min-w-0">{item}</span>
              </li>
            ))}
          </ul>
        ),
      )}
    </div>
  );
}

export function About({ profile, stats }: { profile: Profile; stats: Stat[] }) {
  const hasBio = Boolean(profile.bio);

  return (
    <Section id="about" title="About me">
      {/* Both columns are centred against each other, so a short bio and a tall stat block
          (or the reverse) always sit level instead of hanging from the top. */}
      <div
        className={`grid items-center gap-10 lg:gap-16 ${hasBio && stats.length > 0 ? "lg:grid-cols-2" : ""}`}
      >
        {(hasBio || profile.location) && (
          <div className="space-y-6">
            {profile.location && (
              <p className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium">
                <MapPin aria-hidden className="size-4 text-accent-ink" />
                {profile.location}
              </p>
            )}
            {hasBio && <Bio text={profile.bio} />}
          </div>
        )}

        {stats.length > 0 && (
          <dl className={`grid gap-3 sm:gap-4 ${stats.length > 3 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3"}`}>
            {stats.map((stat, index) => (
              <Reveal
                key={stat.label}
                delay={index * 90}
                className="glass flex flex-col-reverse items-center justify-center gap-1 rounded-3xl px-2 py-7 text-center sm:py-10"
              >
                <dt className="text-xs text-muted-foreground sm:text-sm">{stat.label}</dt>
                <dd
                  className={`font-heading text-4xl font-extrabold whitespace-nowrap text-accent-ink tabular-nums ${
                    stats.length > 3 ? "sm:text-5xl" : "sm:text-6xl"
                  }`}
                >
                  <CountUp value={stat.value} />
                  {stat.plus && "+"}
                </dd>
              </Reveal>
            ))}
          </dl>
        )}
      </div>

      {profile.fun_facts.length > 0 && (
        <div className="mt-16">
          <h3 className="mb-5 text-2xl font-bold">Fun facts</h3>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {profile.fun_facts.map((fact, index) => (
              <Reveal key={`${index}-${fact}`} as="li" delay={(index % 4) * 80} className="grid">
                <FlipCard fact={fact} index={index} />
              </Reveal>
            ))}
          </ul>
        </div>
      )}
    </Section>
  );
}
