import { TriangleAlert } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type { SetupWarning } from "@/lib/setup-checks";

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
