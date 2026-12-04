import { LazyContactForm } from "@/components/sections/lazy-contact-form";
import { SocialLinks } from "@/components/sections/social-links";
import type { Profile } from "@/lib/types";

export function Contact({ profile }: { profile: Profile }) {
  const heading =
    profile.name === "Your Name" ? "Say hello" : `Say hello to ${profile.name.split(" ")[0]}`;

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="aurora relative overflow-hidden"
    >
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-24 sm:px-8 md:py-32 lg:grid-cols-2">
        <div className="space-y-6">
          <h2 id="contact-title" className="text-5xl leading-[0.95] font-extrabold tracking-tight sm:text-7xl">
            {heading}
          </h2>
          <p className="max-w-md text-lg text-muted-foreground">
            Have a project, a role or just a question? Send a message and you&apos;ll get a reply by email.
          </p>
          {profile.contact_email && (
            <a
              href={`mailto:${profile.contact_email}`}
              className="inline-block text-xl font-semibold break-all text-accent-ink underline decoration-2 underline-offset-4"
            >
              {profile.contact_email}
            </a>
          )}
          <SocialLinks socials={profile.socials} />
        </div>
        <LazyContactForm />
      </div>
    </section>
  );
}
