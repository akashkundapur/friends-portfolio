import { Sparkles, Star, Triangle, Zap } from "lucide-react";
import { isVercelUrl } from "@/lib/projects";
import type { Project } from "@/lib/types";

const badge = "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold";

export function ProjectBadges({ project, active = false }: { project: Project; active?: boolean }) {
  return (
    <span className="flex flex-wrap gap-1.5">
      {project.live_url && (
        <span className={`${badge} bg-emerald-500 text-emerald-950`}>
          <span aria-hidden className="relative flex size-2">
            <span className="absolute inset-0 animate-ping rounded-full bg-emerald-950/60" />
            <span className="relative size-2 rounded-full bg-emerald-950" />
          </span>
          Live
        </span>
      )}
      {active && (
        <span className={`${badge} bg-sky-400 text-sky-950`}>
          <Zap aria-hidden className="size-3 fill-current" /> Active this week
        </span>
      )}
      {isVercelUrl(project.live_url) && (
        <span className={`${badge} bg-black text-white`}>
          <Triangle aria-hidden className="size-2.5 fill-current" /> Vercel
        </span>
      )}
      {project.featured && (
        <span className={`${badge} bg-primary text-primary-foreground`}>
          <Sparkles aria-hidden className="size-3" /> Featured
        </span>
      )}
      {project.stars > 0 && (
        <span className={`${badge} bg-card text-card-foreground`}>
          <Star aria-hidden className="size-3 fill-current" /> {project.stars}
          <span className="sr-only"> stars</span>
        </span>
      )}
    </span>
  );
}
