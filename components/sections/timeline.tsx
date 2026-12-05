import { Briefcase, GraduationCap } from "lucide-react";
import type { ComponentType, ReactNode } from "react";
import { Reveal } from "@/components/sections/reveal";
import { Section } from "@/components/sections/section";
import { TimelineLine } from "@/components/sections/timeline-line";
import type { Education, Experience } from "@/lib/types";

type Entry = { id: string; title: string; subtitle: string; when: string; body: string };

/** Each line the owner typed is one bullet. A leading "-" or "•" they added is dropped. */
function bulletLines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*[-*•–]\s*/, "").trim())
    .filter(Boolean);
}

function Track({
  heading,
  icon: Icon,
  entries,
  className,
}: {
  heading: string;
  icon: ComponentType<{ className?: string }>;
  entries: Entry[];
  className?: string;
}): ReactNode {
  if (entries.length === 0) return null;

  return (
    <div className={className}>
      <h3 className="mb-6 flex items-center gap-3 text-2xl font-bold">
        <span className="grid size-10 place-items-center rounded-full bg-primary text-primary-foreground">
          <Icon className="size-5" />
        </span>
        {heading}
      </h3>
      <div className="relative ml-5">
        <TimelineLine />
        <ol className="space-y-8">
          {entries.map((entry) => (
            <Reveal key={entry.id} as="li" className="relative pl-8">
              <span
                aria-hidden
                className="absolute top-2 -left-[7px] size-4 rounded-full border-4 border-brand bg-background"
              />
              <div className="glass space-y-1.5 rounded-3xl p-5">
                {entry.when && <p className="text-sm font-medium text-accent-ink">{entry.when}</p>}
                <h4 className="font-heading text-xl font-bold">{entry.title}</h4>
                {entry.subtitle && <p className="text-muted-foreground">{entry.subtitle}</p>}
                {bulletLines(entry.body).length > 0 && (
                  <ul className="list-disc space-y-1.5 pt-2 pl-5 leading-relaxed marker:text-accent-ink">
                    {bulletLines(entry.body).map((line, index) => (
                      <li key={index}>{line}</li>
                    ))}
                  </ul>
                )}
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </div>
  );
}

export function Timeline({
  experience,
  education,
}: {
  experience: Experience[];
  education: Education[];
}) {
  const title =
    experience.length && education.length
      ? "Experience & education"
      : experience.length
        ? "Experience"
        : "Education";

  return (
    <Section id="journey" title={title}>
      <div className={`grid gap-12 ${experience.length && education.length ? "lg:grid-cols-[1.5fr_1fr]" : ""}`}>
        <Track
          heading="Work"
          icon={Briefcase}
          entries={experience.map((job) => ({
            id: job.id,
            title: job.role,
            subtitle: job.company,
            when: [job.start_date, job.end_date || (job.start_date && "Present")]
              .filter(Boolean)
              .join(" – "),
            body: job.description,
          }))}
        />
        {/* On a phone the two lists stack, and study comes first. From lg up, work sits on the left. */}
        <Track
          className="order-first lg:order-none"
          heading="Study"
          icon={GraduationCap}
          entries={education.map((item) => ({
            id: item.id,
            title: item.school,
            subtitle: item.degree,
            when: item.year,
            body: "",
          }))}
        />
      </div>
    </Section>
  );
}
