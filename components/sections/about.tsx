import { MapPin } from "lucide-react";
import { FlipCard } from "@/components/sections/flip-card";
import { Section } from "@/components/sections/section";
import type { Profile } from "@/lib/types";

export type Stat = { label: string; value: number };

export function About({ profile, stats }: { profile: Profile; stats: Stat[] }) {
  return (
    <Section
      id="about"
      title="About me"
      aside={
        profile.location && (
          <p className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium">
            <MapPin aria-hidden className="size-4 text-accent-ink" />
            {profile.location}
          </p>
        )
      }
    >
      <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr] lg:gap-16">
        {profile.bio && (
          <p className="max-w-2xl text-xl leading-relaxed text-pretty whitespace-pre-line sm:text-2xl">
            {profile.bio}
          </p>
        )}
        {stats.length > 0 && (
          <dl className="flex flex-wrap content-start gap-x-10 gap-y-6 lg:flex-col">
            {stats.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse">
                <dt className="text-muted-foreground">{stat.label}</dt>
                <dd className="font-heading text-6xl font-extrabold text-accent-ink tabular-nums">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      {profile.fun_facts.length > 0 && (
        <div className="mt-14">
          <h3 className="mb-5 text-2xl font-bold">Fun facts</h3>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {profile.fun_facts.map((fact, index) => (
              <li key={`${index}-${fact}`} className="grid">
                <FlipCard fact={fact} index={index} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </Section>
  );
}
