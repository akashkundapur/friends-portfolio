import { CircleAlert, CircleDashed } from "lucide-react";
import type { EnvVarInfo } from "@/lib/env";

function VarCard({ info, required }: { info: EnvVarInfo; required: boolean }) {
  const Icon = required ? CircleAlert : CircleDashed;

  return (
    <li className="glass flex gap-3 rounded-2xl p-4">
      <Icon
        aria-hidden
        className={`mt-0.5 size-5 shrink-0 ${required ? "text-destructive" : "text-muted-foreground"}`}
      />
      <div className="min-w-0 space-y-1">
        <code className="font-mono text-sm font-semibold break-all">{info.name}</code>
        <p className="text-sm">{info.what}</p>
        <p className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground">Where:</span> {info.where}
        </p>
      </div>
    </li>
  );
}

/** Shown instead of the site until the required environment variables exist. */
export function SetupScreen({
  missing,
  optional,
}: {
  missing: EnvVarInfo[];
  optional: EnvVarInfo[];
}) {
  return (
    <main className="aurora relative min-h-dvh overflow-hidden px-4 py-12">
      <div className="mx-auto max-w-2xl space-y-8">
        <header className="space-y-3 text-center">
          <p aria-hidden className="text-5xl">
            🛠️
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-balance">
            Almost there! Your portfolio needs a few settings
          </h1>
          <p className="text-muted-foreground">
            {missing.length} required {missing.length === 1 ? "value is" : "values are"} missing.
          </p>
        </header>

        <section aria-labelledby="required-heading" className="space-y-3">
          <h2 id="required-heading" className="font-semibold">
            Add these
          </h2>
          <ul className="space-y-3">
            {missing.map((info) => (
              <VarCard key={info.name} info={info} required />
            ))}
          </ul>
        </section>

        <section className="glass space-y-2 rounded-2xl p-5 text-sm">
          <h2 className="font-semibold">How to add them</h2>
          <p>
            <strong>On Vercel:</strong> your project → Settings → Environment Variables → add each one
            → then Deployments → ⋯ → <strong>Redeploy</strong>.
          </p>
          <p>
            <strong>On your computer:</strong> copy <code className="font-mono">.env.example</code> to{" "}
            <code className="font-mono">.env.local</code>, fill it in, and restart{" "}
            <code className="font-mono">npm run dev</code>.
          </p>
          <p className="text-muted-foreground">
            The full walkthrough is in <code className="font-mono">SETUP-GUIDE.md</code>.
          </p>
        </section>

        {optional.length > 0 && (
          <details className="space-y-3">
            <summary className="cursor-pointer font-semibold">
              Optional extras ({optional.length})
            </summary>
            <ul className="mt-3 space-y-3">
              {optional.map((info) => (
                <VarCard key={info.name} info={info} required={false} />
              ))}
            </ul>
          </details>
        )}
      </div>
    </main>
  );
}
