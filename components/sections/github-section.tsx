import { ArrowUpRight, Zap } from "lucide-react";
import { CountUp } from "@/components/sections/count-up";
import { GithubHeatmap } from "@/components/sections/github-heatmap";
import { LanguageDonut } from "@/components/sections/language-donut";
import { Reveal } from "@/components/sections/reveal";
import { Section } from "@/components/sections/section";
import type { GithubSummary } from "@/lib/github/summary";

export function GithubSection({ summary }: { summary: GithubSummary }) {
  const stats = [
    { label: "Repositories", value: summary.repos },
    { label: "Stars earned", value: summary.stars },
    { label: "Followers", value: summary.followers },
  ];
  const hasLanguages = summary.languages.length > 0;
  const hasHeatmap = summary.calendar !== null;

  return (
    <Section
      id="github"
      title="On GitHub"
      aside={
        <a
          href={summary.url}
          target="_blank"
          rel="noreferrer"
          className="glass inline-flex h-11 items-center gap-1.5 rounded-full px-5 text-sm font-semibold"
        >
          @{summary.login} <ArrowUpRight aria-hidden className="size-4" />
        </a>
      }
    >
      <dl className="grid grid-cols-3 gap-3 sm:gap-4">
        {stats.map((stat, index) => (
          <Reveal
            key={stat.label}
            delay={index * 90}
            className="glass flex flex-col-reverse items-center gap-1 rounded-3xl px-2 py-6 text-center sm:py-8"
          >
            <dt className="text-xs text-muted-foreground sm:text-sm">{stat.label}</dt>
            <dd className="font-heading text-2xl font-extrabold whitespace-nowrap text-accent-ink tabular-nums sm:text-5xl">
              <CountUp value={stat.value} abbreviate />
            </dd>
          </Reveal>
        ))}
      </dl>

      {summary.active.ids.length > 0 && (
        <Reveal className="mt-4 sm:mt-5">
          <p className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium">
            <Zap aria-hidden className="size-4 fill-sky-400 text-sky-400" />
            {summary.active.ids.length} {summary.active.ids.length === 1 ? "repository was" : "repositories were"} updated in
            the last 7 days
          </p>
        </Reveal>
      )}

      {summary.achievements.length > 0 && (
        <Reveal className="glass mt-4 rounded-[2rem] p-5 sm:mt-5 sm:p-7">
          <h3 className="mb-5 text-xl font-bold">Achievements</h3>
          <ul className="flex flex-wrap gap-x-4 gap-y-5">
            {summary.achievements.map((badge) => (
              <li key={badge.slug}>
                <a
                  href={badge.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex w-24 flex-col items-center gap-2 text-center sm:w-28"
                >
                  {/* GitHub's own badge picture, served from its asset host. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={badge.image}
                    alt=""
                    width={80}
                    height={80}
                    loading="lazy"
                    decoding="async"
                    className="size-16 transition-transform group-hover:scale-110 sm:size-20"
                  />
                  <span className="text-sm leading-tight font-semibold">
                    {badge.name}
                    {badge.tier && (
                      <span className="block text-xs font-medium text-muted-foreground capitalize">{badge.tier}</span>
                    )}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </Reveal>
      )}

      {(hasHeatmap || hasLanguages) && (
        <div className={`mt-4 grid gap-4 sm:mt-5 sm:gap-5 ${hasHeatmap && hasLanguages ? "lg:grid-cols-[1.6fr_1fr]" : ""}`}>
          {summary.calendar && (
            <Reveal className="glass min-w-0 rounded-[2rem] p-5 sm:p-7">
              <GithubHeatmap weeks={summary.calendar.weeks} total={summary.calendar.total} />
            </Reveal>
          )}
          {hasLanguages && (
            <Reveal delay={120} className="glass flex min-w-0 flex-col justify-center gap-4 rounded-[2rem] p-5 sm:p-7">
              <h3 className="text-xl font-bold">Top languages</h3>
              <LanguageDonut languages={summary.languages} />
            </Reveal>
          )}
        </div>
      )}
    </Section>
  );
}
