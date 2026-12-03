import { Globe } from "lucide-react";
import type { ComponentType, SVGProps } from "react";
import { GitHubIcon, InstagramIcon, LinkedInIcon, XIcon } from "@/components/icons";
import { Magnetic } from "@/components/sections/magnetic";
import type { Socials } from "@/lib/types";

const NETWORKS: { key: keyof Socials; label: string; icon: ComponentType<SVGProps<SVGSVGElement>> }[] = [
  { key: "github", label: "GitHub", icon: GitHubIcon },
  { key: "linkedin", label: "LinkedIn", icon: LinkedInIcon },
  { key: "x", label: "X", icon: XIcon },
  { key: "instagram", label: "Instagram", icon: InstagramIcon },
  { key: "website", label: "Website", icon: Globe },
];

/** Only web links are rendered, so a bad value in the database can't become a script link. */
const isWebLink = (url: string | undefined): url is string => /^https?:\/\//i.test(url ?? "");

export function SocialLinks({ socials, className = "" }: { socials: Socials; className?: string }) {
  const links = NETWORKS.filter(({ key }) => isWebLink(socials[key]));
  if (links.length === 0) return null;

  return (
    <ul className={`flex flex-wrap gap-3 ${className}`}>
      {links.map(({ key, label, icon: Icon }) => (
        <li key={key}>
          <Magnetic strength={0.45}>
            <a
              href={socials[key]}
              target="_blank"
              rel="noreferrer me"
              aria-label={label}
              className="glass grid size-12 place-items-center rounded-full text-xl transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              <Icon aria-hidden className="size-5" />
            </a>
          </Magnetic>
        </li>
      ))}
    </ul>
  );
}
