import { CommandButton } from "@/components/sections/command-button";
import { MobileMenu } from "@/components/sections/mobile-menu";
import { ThemeToggle } from "@/components/sections/theme-toggle";

export type NavLink = { id: string; label: string };

/** A floating pill: the section links on larger screens, a menu button on phones. */
export function SiteHeader({ name, links }: { name: string; links: NavLink[] }) {
  return (
    <header className="fixed inset-x-0 top-3 z-30 flex justify-center px-3">
      <div className="glass flex max-w-full items-center gap-1 rounded-full p-1.5 shadow-lg shadow-black/5">
        <a
          href="#home"
          className="flex min-h-11 min-w-0 max-w-40 items-center rounded-full px-3 font-heading text-sm font-bold md:min-h-9"
        >
          <span className="truncate">{name}</span>
        </a>
        <nav aria-label="Sections" className="hidden md:block">
          <ul className="flex">
            {links.map((link) => (
              <li key={link.id}>
                <a
                  href={`#${link.id}`}
                  className="block rounded-full px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <CommandButton />
        <ThemeToggle />
        <MobileMenu links={links} />
      </div>
    </header>
  );
}
