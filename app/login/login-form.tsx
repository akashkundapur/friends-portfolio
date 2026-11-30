"use client";

import { useActionState } from "react";
import { Loader2, Mail, MailCheck } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { sendMagicLink, type LoginState } from "./actions";

const initialState: LoginState = { status: "idle", message: "" };

export function LoginForm() {
  const [state, formAction, pending] = useActionState(sendMagicLink, initialState);

  if (state.status === "sent") {
    return (
      <div role="status" className="space-y-3 text-center">
        <MailCheck aria-hidden className="mx-auto size-10 text-primary" />
        <p className="text-lg font-medium">{state.message}</p>
        <p className="text-sm text-muted-foreground">
          Sent to <strong>{state.email}</strong>. Open it in <em>this same browser</em>. Check spam if
          it takes more than a minute.
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="email">Your email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          defaultValue={state.email}
          aria-invalid={state.status === "error"}
          aria-describedby={state.status === "error" ? "login-error" : undefined}
          className="h-11"
        />
      </div>

      {state.status === "error" && (
        <Alert variant="destructive" id="login-error">
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}

      <Button type="submit" disabled={pending} className="h-11 w-full">
        {pending ? (
          <Loader2 aria-hidden className="animate-spin" />
        ) : (
          <Mail aria-hidden />
        )}
        {pending ? "Sending…" : "Email me a magic link"}
      </Button>
    </form>
  );
}
