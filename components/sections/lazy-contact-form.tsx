"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

// The form brings its own validation code with it, so it is fetched only when it is near.
const ContactForm = dynamic(() => import("@/components/sections/contact-form").then((m) => m.ContactForm), {
  ssr: false,
});

/** Same size as the real form, so nothing jumps when it arrives. */
function FormPlaceholder() {
  return (
    <div aria-hidden className="glass min-h-[30rem] space-y-5 rounded-[2rem] p-6 sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="h-14 rounded-lg bg-muted/60" />
        <div className="h-14 rounded-lg bg-muted/60" />
      </div>
      <div className="h-14 rounded-lg bg-muted/60" />
      <div className="h-28 rounded-lg bg-muted/60" />
      <div className="h-13 rounded-full bg-primary/40" />
    </div>
  );
}

/** Shows the form once the visitor scrolls within a screen or two of it. */
export function LazyContactForm() {
  const holder = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const element = holder.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        observer.disconnect();
      },
      { rootMargin: "900px 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={holder} className="self-start">
      {near ? <ContactForm /> : <FormPlaceholder />}
      <noscript>
        <p className="glass rounded-3xl p-6 text-sm text-muted-foreground">
          The contact form needs JavaScript. Please email instead, using the address shown here.
        </p>
      </noscript>
    </div>
  );
}
