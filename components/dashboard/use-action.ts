"use client";

import { unstable_rethrow } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import type { ActionResult } from "@/lib/actions/owner-action";

/** Runs a Server Action with a pending flag and a success or error toast. */
export function useAction() {
  const [pending, startTransition] = useTransition();

  const run = (action: () => Promise<ActionResult>, onSuccess?: () => void) => {
    startTransition(async () => {
      try {
        const result = await action();
        if (result.ok) {
          toast.success(result.message);
          onSuccess?.();
        } else {
          toast.error(result.message);
        }
      } catch (error) {
        unstable_rethrow(error); // let redirects (e.g. expired session) happen
        toast.error("Something went wrong. Check your connection and try again.");
      }
    });
  };

  return { pending, run };
}
