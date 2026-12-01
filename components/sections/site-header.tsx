import { ThemeToggle } from "@/components/sections/theme-toggle";

export type NavLink = { id: string; label: string };

/** A floating pill with the section links. */
export function SiteHeader({ name, links }: { name: string; links: NavLink[] }) {
  return (
    <header className="fixed inset-x-0 top-3 z-30 flex justify-center px-3">
      <div className="glass flex max-w-full items-center gap-1 rounded-full p-1.5 shadow-lg shadow-black/5">
        <a href="#home" className="max-w-40 truncate rounded-full px-3 py-1.5 font-heading text-sm font-bold">
          {name}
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
        <ThemeToggle />
        <a
          href="#contact"
          className="rounded-full bg-primary px-4 py-1.5 text-sm font-semibold whitespace-nowrap text-primary-foreground md:hidden"
        >
          Contact
        </a>
      </div>
    </header>
  );
}
