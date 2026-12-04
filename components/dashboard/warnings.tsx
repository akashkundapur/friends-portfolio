import { TriangleAlert } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type { SetupWarning } from "@/lib/setup-checks";

/** Shown when the website code is newer than the database. The fix is always the same one step. */
export function UpdateNeeded({ what }: { what: string }) {
  return (
    <Alert>
      <TriangleAlert aria-hidden />
      <AlertTitle>One quick update needed</AlertTitle>
      <AlertDescription>
        Your database doesn&apos;t have {what} yet. Open Supabase → SQL Editor → New query, paste the latest{" "}
        <code>supabase/setup.sql</code> (with your email on line 1) and click Run. It only adds things and never
        overwrites your content. Then reload this page.
      </AlertDescription>
    </Alert>
  );
}

export function Warnings({ warnings }: { warnings: SetupWarning[] }) {
  if (warnings.length === 0) return null;

  return (
    <div className="mb-5 space-y-3">
      {warnings.map((warning) => (
        <Alert key={warning.title}>
          <TriangleAlert aria-hidden />
          <AlertTitle>{warning.title}</AlertTitle>
          <AlertDescription>{warning.detail}</AlertDescription>
        </Alert>
      ))}
    </div>
  );
}
