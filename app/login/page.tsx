import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { getOwner } from "@/lib/auth";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Owner login",
  robots: { index: false, follow: false },
};

const ERRORS: Record<string, string> = {
  private: "This portfolio is private to edit 🙏",
  expired: "That link has expired or was already used. Request a fresh one below.",
  link: "That sign-in link didn't work. Request a new one and open it in this same browser.",
};

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  if (await getOwner()) redirect("/dashboard");

  const { error } = await searchParams;
  const errorMessage = typeof error === "string" ? ERRORS[error] : undefined;

  return (
    <main className="aurora relative grid min-h-dvh place-items-center overflow-hidden px-4 py-16">
      <div className="glass w-full max-w-sm space-y-6 rounded-3xl p-8">
        <header className="space-y-2 text-center">
          <p aria-hidden className="text-4xl">
            ✏️
          </p>
          <h1 className="text-2xl font-semibold tracking-tight">Edit your portfolio</h1>
          <p className="text-sm text-muted-foreground">
            No password needed. We email you a link that signs you in.
          </p>
        </header>

        {errorMessage && (
          <Alert variant="destructive">
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
        )}

        <LoginForm />

        <Link
          href="/"
          className="flex items-center justify-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft aria-hidden className="size-4" /> Back to the portfolio
        </Link>
      </div>
    </main>
  );
}
