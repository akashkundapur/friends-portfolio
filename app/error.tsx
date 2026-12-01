"use client";

import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main role="alert" className="grid min-h-svh place-items-center px-5 text-center">
      <div className="max-w-md space-y-4">
        <p aria-hidden className="text-5xl">
          🔌
        </p>
        <h1 className="text-3xl font-extrabold">The portfolio didn&apos;t load</h1>
        <p className="text-muted-foreground">Something couldn&apos;t be reached. Please try again.</p>
        <Button size="lg" onClick={reset}>
          <RotateCcw aria-hidden /> Try again
        </Button>
      </div>
    </main>
  );
}
