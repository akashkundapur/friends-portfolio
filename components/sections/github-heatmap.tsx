import type { ContributionDay } from "@/lib/github/graphql";

const CELL = 11;
const GAP = 3;
const STEP = CELL + GAP;
const TOP = 16; // room for month names
/** How much of the accent each activity level gets; level 0 is the empty colour. */
const MIX = [0, 28, 50, 75, 100];

const fill = (level: number) =>
  level === 0 ? "var(--muted)" : `color-mix(in oklab, var(--brand) ${MIX[level]}%, var(--muted))`;

const month = new Intl.DateTimeFormat("en", { month: "short", timeZone: "UTC" });
const day = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });

function Grid({ weeks, titles }: { weeks: ContributionDay[][]; titles: boolean }) {
  const width = weeks.length * STEP - GAP;

  return (
    <svg
      viewBox={`0 0 ${width} ${TOP + 7 * STEP - GAP}`}
      width={width}
      height={TOP + 7 * STEP - GAP}
      aria-hidden
      className="max-w-full"
    >
      {weeks.map((week, x) => {
        const first = week[0] && new Date(`${week[0].date}T00:00:00Z`);
        // Name a month above the first full week that starts it.
        const label = first && first.getUTCDate() <= 7 ? month.format(first) : null;
        return (
          <g key={week[0]?.date ?? x} transform={`translate(${x * STEP} 0)`}>
            {label && (
              <text y="10" className="fill-muted-foreground text-[10px]">
                {label}
              </text>
            )}
            {week.map((d, y) => (
              <rect
                key={d.date}
                y={TOP + y * STEP}
                width={CELL}
                height={CELL}
                rx="3"
                style={{ fill: fill(d.level) }}
              >
                {titles && (
                  <title>{`${d.count} contribution${d.count === 1 ? "" : "s"} on ${day.format(new Date(`${d.date}T00:00:00Z`))}`}</title>
                )}
              </rect>
            ))}
          </g>
        );
      })}
    </svg>
  );
}

/** A year of activity. Phones get the last half year so the squares stay a readable size. */
export function GithubHeatmap({ weeks, total }: { weeks: ContributionDay[][]; total: number }) {
  return (
    <figure className="space-y-3">
      <figcaption className="text-sm text-muted-foreground">
        <strong className="text-foreground tabular-nums">{total.toLocaleString("en")}</strong> contributions in the last year
      </figcaption>
      <div role="img" aria-label={`${total} contributions in the last year`}>
        <div className="hidden overflow-x-auto sm:block">
          <Grid weeks={weeks} titles />
        </div>
        <div className="sm:hidden">
          <Grid weeks={weeks.slice(-26)} titles={false} />
        </div>
      </div>
      <div aria-hidden className="flex items-center gap-1.5 text-xs text-muted-foreground">
        Less
        {[0, 1, 2, 3, 4].map((level) => (
          <span key={level} className="size-3 rounded-[3px]" style={{ background: fill(level) }} />
        ))}
        More
      </div>
    </figure>
  );
}
