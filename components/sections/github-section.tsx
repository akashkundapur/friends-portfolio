import { ArrowUpRight } from "lucide-react";
import { GithubHeatmap } from "@/components/sections/github-heatmap";
import { LanguageDonut } from "@/components/sections/language-donut";
import { Section } from "@/components/sections/section";
import type { GithubSummary } from "@/lib/github/summary";

const full = new Intl.NumberFormat("en");
const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

/** 1,337 stays as is; 25,460 becomes 25.5K so it always fits its card. */
const short = (value: number) => (value >= 10_000 ? compact.format(value) : full.format(value));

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
        {stats.map((stat) => (
          <div key={stat.label} className="glass flex flex-col-reverse items-center gap-1 rounded-3xl px-2 py-6 text-center sm:py-8">
            <dt className="text-xs text-muted-foreground sm:text-sm">{stat.label}</dt>
            <dd
              title={full.format(stat.value)}
              className="font-heading text-2xl font-extrabold whitespace-nowrap text-accent-ink tabular-nums sm:text-5xl"
            >
              {short(stat.value)}
            </dd>
          </div>
        ))}
      </dl>

      {(hasHeatmap || hasLanguages) && (
        <div className={`mt-4 grid gap-4 sm:mt-5 sm:gap-5 ${hasHeatmap && hasLanguages ? "lg:grid-cols-[1.6fr_1fr]" : ""}`}>
          {summary.calendar && (
            <div className="glass min-w-0 rounded-[2rem] p-5 sm:p-7">
              <GithubHeatmap weeks={summary.calendar.weeks} total={summary.calendar.total} />
            </div>
          )}
          {hasLanguages && (
            <div className="glass flex min-w-0 flex-col justify-center gap-4 rounded-[2rem] p-5 sm:p-7">
              <h3 className="text-xl font-bold">Top languages</h3>
              <LanguageDonut languages={summary.languages} />
            </div>
          )}
        </div>
      )}
    </Section>
  );
}
