/** A tilted, endlessly scrolling banner of wins. */
export function Achievements({ achievements }: { achievements: string[] }) {
  // Repeat short lists so one copy is always wider than the screen.
  const repeats = Math.max(1, Math.ceil(8 / achievements.length));
  const copy = Array.from({ length: repeats }, () => achievements).flat();

  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {copy.map((achievement, index) => (
        <li
          key={index}
          // Repeats are decoration: screen readers hear each achievement once.
          aria-hidden={index >= achievements.length || undefined}
          className="flex items-center font-heading text-3xl font-extrabold whitespace-nowrap sm:text-5xl"
        >
          <span className="px-6">{achievement}</span>
          <span aria-hidden className="text-2xl opacity-60">
            ✦
          </span>
        </li>
      ))}
    </ul>
  );

  return (
    <section id="achievements" aria-label="Achievements" className="overflow-hidden py-14">
      <div className="-mx-4 -rotate-2 bg-primary py-5 text-primary-foreground">
        <div className="marquee" style={{ ["--marquee-duration" as string]: `${copy.length * 4}s` }}>
          {row(false)}
          {row(true)}
        </div>
      </div>
    </section>
  );
}
