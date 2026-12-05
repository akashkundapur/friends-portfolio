"use client";

import {
  Briefcase,
  ExternalLink,
  FolderKanban,
  GraduationCap,
  House,
  Inbox,
  LogOut,
  MessageSquareQuote,
  Palette,
  Settings,
  Sparkles,
  User,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ComponentType, type ReactNode } from "react";
import { signOut } from "@/app/login/actions";
import { GitHubIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";

type NavItem = { href: string; label: string; icon: ComponentType<{ className?: string }> };

const NAV: NavItem[] = [
  { href: "/dashboard", label: "Home", icon: House },
  { href: "/dashboard/profile", label: "Profile", icon: User },
  { href: "/dashboard/appearance", label: "Avatar & Theme", icon: Palette },
  { href: "/dashboard/skills", label: "Skills", icon: Sparkles },
  { href: "/dashboard/projects", label: "Projects", icon: FolderKanban },
  { href: "/dashboard/github", label: "Import from GitHub", icon: GitHubIcon },
  { href: "/dashboard/experience", label: "Experience", icon: Briefcase },
  { href: "/dashboard/education", label: "Education", icon: GraduationCap },
  { href: "/dashboard/testimonials", label: "Testimonials", icon: MessageSquareQuote },
  { href: "/dashboard/messages", label: "Messages", icon: Inbox },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

/** Sidebar on desktop, a swipeable bottom bar on phones. */
export function DashboardShell({ unread, children }: { unread: number; children: ReactNode }) {
  const pathname = usePathname();
  const bottomBar = useRef<HTMLElement>(null);

  // Keep the current tab visible in the swipeable bar.
  useEffect(() => {
    bottomBar.current
      ?.querySelector('[aria-current="page"]')
      ?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [pathname]);

  const links = (className: string) =>
    NAV.map(({ href, label, icon: Icon }) => (
      <Link
        key={href}
        href={href}
        aria-current={pathname === href ? "page" : undefined}
        className={`relative rounded-xl font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground ${className}`}
      >
        <Icon className="size-5 shrink-0" />
        <span>{label}</span>
        {href === "/dashboard/messages" && unread > 0 && (
          <span className="absolute top-1 right-1 min-w-5 rounded-full bg-destructive px-1.5 text-center text-xs text-white md:top-1/2 md:right-2 md:-translate-y-1/2">
            {unread > 99 ? "99+" : unread}
            <span className="sr-only"> unread messages</span>
          </span>
        )}
      </Link>
    ));

  const actions = (
    <>
      <Button asChild variant="ghost" size="sm" className="justify-start">
        <Link href="/" target="_blank">
          <ExternalLink aria-hidden /> View site
        </Link>
      </Button>
      <form action={signOut}>
        <Button type="submit" variant="ghost" size="sm" className="w-full justify-start">
          <LogOut aria-hidden /> Sign out
        </Button>
      </form>
    </>
  );

  return (
    <div className="min-h-dvh md:flex">
      <aside aria-label="Dashboard menu" className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col gap-1 overflow-y-auto border-r bg-card p-4 md:flex">
        <p className="mb-3 px-3 text-lg font-semibold">✨ Dashboard</p>
        <nav aria-label="Dashboard" className="flex flex-col gap-1">
          {links("flex items-center gap-3 px-3 py-2 text-sm")}
        </nav>
        <div className="mt-auto flex flex-col gap-1 pt-4">{actions}</div>
      </aside>

      <header className="sticky top-0 z-20 flex items-center justify-between border-b bg-card/90 px-4 py-2 backdrop-blur md:hidden">
        <p className="font-semibold">✨ Dashboard</p>
        <div className="flex gap-1">{actions}</div>
      </header>

      <main className="min-w-0 flex-1 px-4 pt-6 pb-28 md:px-8 md:pb-12">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>

      <nav
        ref={bottomBar}
        aria-label="Dashboard"
        className="fixed inset-x-0 bottom-0 z-20 flex gap-1 overflow-x-auto border-t bg-card/95 p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur md:hidden"
      >
        {links("flex min-w-20 shrink-0 flex-col items-center gap-1 px-2 py-1.5 text-[0.7rem] whitespace-nowrap")}
      </nav>
    </div>
  );
}
