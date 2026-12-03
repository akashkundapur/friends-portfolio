import Link from "next/link";
import { FluentEmoji } from "@/components/sections/fluent-emoji";

export default function NotFound() {
  return (
    <main className="aurora relative grid min-h-svh place-items-center overflow-hidden px-5 text-center">
      <div className="space-y-6">
        <div className="mx-auto size-36 sm:size-44" style={{ animation: "float-y 4s ease-in-out infinite" }}>
          <FluentEmoji folder="Telescope" file="3D/telescope_3d.png" fallback="🔭" className="size-full" />
        </div>
        <h1 className="bg-gradient-to-r from-brand to-brand-2 bg-clip-text font-heading text-[clamp(6rem,28vw,14rem)] leading-none font-extrabold tracking-tighter text-transparent">
          404
        </h1>
        <div className="space-y-2">
          <p className="text-2xl font-bold">This page wandered off</p>
          <p className="text-muted-foreground">The link may be old, or the address has a typo.</p>
        </div>
        <Link
          href="/"
          className="inline-flex h-13 items-center rounded-full bg-primary px-8 font-semibold text-primary-foreground shadow-xl shadow-primary/30 transition-transform hover:-translate-y-0.5"
        >
          Back to the portfolio
        </Link>
      </div>
    </main>
  );
}
