/**
 * The hero's backdrop without WebGL: soft glowing orbs in the owner's colours. It is what
 * phones, reduced-motion visitors and old browsers see, and what shows while the 3D scene loads.
 * Pure CSS, so it costs next to nothing.
 */
export function Poster({ className = "" }: { className?: string }) {
  const orb = "poster-orb absolute rounded-full";

  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <span
        className={`${orb} top-[8%] right-[-8%] size-[22rem] sm:size-[30rem]`}
        style={{ background: "radial-gradient(circle at 35% 30%, var(--brand-2), var(--brand) 55%, transparent 72%)", opacity: 0.55, animation: "orb-drift 9s ease-in-out infinite alternate" }}
      />
      <span
        className={`${orb} bottom-[6%] left-[-10%] size-[16rem] sm:size-[22rem]`}
        style={{ background: "radial-gradient(circle at 60% 40%, var(--brand), transparent 70%)", opacity: 0.4, animation: "orb-drift 12s ease-in-out -4s infinite alternate-reverse" }}
      />
      <span
        className={`${orb} top-[40%] left-[38%] size-[9rem]`}
        style={{ background: "radial-gradient(circle at 40% 35%, var(--brand-2), transparent 70%)", opacity: 0.35, animation: "orb-drift 7s ease-in-out -2s infinite alternate" }}
      />
    </div>
  );
}
