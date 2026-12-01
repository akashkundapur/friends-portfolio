import { ArrowUp } from "lucide-react";
import Link from "next/link";

export function Footer({ name }: { name: string }) {
  return (
    <footer className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-8 sm:px-8">
      <p className="text-sm text-muted-foreground">
        © {new Date().getFullYear()} {name}
      </p>
      <div className="flex items-center gap-2">
        <Link
          href="/login"
          prefetch={false}
          aria-label="Edit this portfolio (owner only)"
          title="Owner login"
          className="grid size-11 place-items-center rounded-full opacity-60 transition hover:bg-muted hover:opacity-100"
        >
          <span aria-hidden>✏️</span>
        </Link>
        <a
          href="#home"
          className="glass inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-medium"
        >
          Back to top <ArrowUp aria-hidden className="size-4" />
        </a>
      </div>
    </footer>
  );
}
