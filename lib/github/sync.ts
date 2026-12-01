import "server-only";
import { isWebUrl, normalizeUrl } from "@/lib/schemas";
import type { GithubRepo } from "@/lib/github/rest";
import type { GithubSnapshot, Project } from "@/lib/types";

/** "my-cool-app" → "My Cool App". Names that already have capitals are left alone. */
export function humanizeRepoName(name: string): string {
  const spaced = name.replace(/[-_]+/g, " ").trim();
  if (!/^[a-z0-9 .]+$/.test(spaced)) return spaced;
  return spaced.replace(/\b[a-z]/g, (letter) => letter.toUpperCase());
}

/** What GitHub says about a repository, in the shape of our project fields. */
export function projectFromRepo(repo: GithubRepo): GithubSnapshot {
  const homepage = normalizeUrl(repo.homepage ?? "");
  const tags = [repo.language, ...repo.topics]
    .filter((tag): tag is string => Boolean(tag))
    .map((tag) => tag.slice(0, 30));

  return {
    title: humanizeRepoName(repo.name).slice(0, 80),
    description: (repo.description ?? "").slice(0, 1000),
    tags: [...new Set(tags)].slice(0, 12),
    repo_url: repo.html_url,
    // The repository's "Website" box. People put their Vercel address there.
    live_url: isWebUrl(homepage) ? homepage : null,
  };
}

/** The columns a sync is allowed to change. Anything left out is not touched. */
export type ProjectUpdate = Partial<
  Pick<Project, "title" | "description" | "tags" | "repo_url" | "live_url" | "stars" | "github_snapshot">
>;

/** True when two values (text, or a list of tags) are the same. Handy for spotting edits. */
export function sameValue(a: unknown, b: unknown): boolean {
  return JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
}

/**
 * Decides what a sync changes on a project that was imported from GitHub.
 *
 *   existing   the project as it is now (including any edits the owner made by hand)
 *   repo       what GitHub says right now
 *   overwrite  the "Overwrite my edits" switch in the dashboard
 *
 * `existing.github_snapshot` holds what GitHub said at the LAST sync. Comparing it with
 * `existing` shows which fields the owner has changed by hand since then.
 *
 * TODO(you): hand-off #2. Today only the star count refreshes, plus everything when
 * `overwrite` is on. Decide the policy you actually want: for example, update a field
 * from GitHub when the owner has NOT edited it (use sameValue(existing.title,
 * existing.github_snapshot?.title)), but keep their version when they have.
 */
export function mergeRepoIntoProject(
  existing: Project,
  repo: GithubRepo,
  overwrite: boolean,
): ProjectUpdate {
  const fromGithub = projectFromRepo(repo);
  const update: ProjectUpdate = {
    stars: repo.stargazers_count,
    github_snapshot: fromGithub,
  };

  if (overwrite) Object.assign(update, fromGithub);
  return update;
}
