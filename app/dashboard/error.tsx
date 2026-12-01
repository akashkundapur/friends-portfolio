"use client";

import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function DashboardError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="mx-auto max-w-lg space-y-4 rounded-3xl border bg-card p-8">
      <h1 className="text-xl font-semibold">Couldn&apos;t load your data 😕</h1>
      <ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">
        <li>
          Did you run <code className="font-mono">supabase/setup.sql</code> in the Supabase SQL
          Editor?
        </li>
        <li>Is your Supabase project paused? Open supabase.com and press “Restore”.</li>
        <li>Are the Supabase URL and keys correct in your environment variables?</li>
      </ul>
      <Button onClick={reset}>
        <RotateCcw aria-hidden /> Try again
      </Button>
    </div>
  );
}
