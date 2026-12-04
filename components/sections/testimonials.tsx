import { Reveal } from "@/components/sections/reveal";
import { Section } from "@/components/sections/section";
import type { Testimonial } from "@/lib/types";

function Person({ name, role, photo }: { name: string; role: string; photo: string | null }) {
  return (
    <figcaption className="flex items-center gap-3">
      {photo ? (
        // A plain <img>: tiny pictures from our own storage, so Next's image service isn't needed.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={photo}
          alt=""
          width={48}
          height={48}
          loading="lazy"
          decoding="async"
          className="size-12 shrink-0 rounded-full object-cover"
        />
      ) : (
        <span
          aria-hidden
          className="grid size-12 shrink-0 place-items-center rounded-full bg-primary font-heading text-lg font-bold text-primary-foreground"
        >
          {(Array.from(name.trim())[0] ?? "?").toUpperCase()}
        </span>
      )}
      <span className="min-w-0">
        <span className="wrap-anywhere block font-semibold">{name}</span>
        {role && <span className="wrap-anywhere block text-sm text-muted-foreground">{role}</span>}
      </span>
    </figcaption>
  );
}

export function Testimonials({ items }: { items: Testimonial[] }) {
  const single = items.length === 1;
  const layout = single
    ? "mx-auto max-w-3xl"
    : items.length === 2
      ? "md:grid-cols-2"
      : "md:grid-cols-2 lg:grid-cols-3";

  return (
    <Section id="testimonials" title="What people say">
      <ul className={`grid gap-5 ${layout}`}>
        {items.map((item, index) => (
          <Reveal key={item.id} as="li" delay={(index % 3) * 90} className="grid">
            <figure className="glass flex flex-col justify-between gap-6 rounded-[2rem] p-6 sm:p-8">
              <div>
                <span aria-hidden className="block font-heading text-7xl leading-[0.6] font-extrabold text-accent-ink opacity-40 select-none">
                  &ldquo;
                </span>
                <blockquote
                  className={`wrap-anywhere mt-3 leading-relaxed text-pretty ${single ? "text-2xl sm:text-3xl" : "text-lg"}`}
                >
                  {item.quote}
                </blockquote>
              </div>
              <Person name={item.author} role={item.role} photo={item.photo_url} />
            </figure>
          </Reveal>
        ))}
      </ul>
    </Section>
  );
}
