import "server-only";
import { getGithubAchievements, type GithubAchievement } from "@/lib/github/achievements";
import { getContributions, type ContributionCalendar } from "@/lib/github/graphql";
import { getGithubRepos, getGithubUser } from "@/lib/github/rest";
import { activeThisWeek, type ActiveRepos } from "@/lib/projects";

export type LanguageShare = { name: string; count: number; percent: number };

export type GithubSummary = {
  login: string;
  url: string;
  repos: number;
  stars: number;
  followers: number;
  languages: LanguageShare[];
  calendar: ContributionCalendar | null;
  /** Repositories pushed to in the last 7 days. */
  active: ActiveRepos;
  /** The badges on the GitHub profile (Pull Shark, YOLO...). Empty when there are none. */
  achievements: GithubAchievement[];
};

/**
 * Everything the public GitHub section shows. Returns null on any problem (no username,
 * unknown user, rate limit), so the section quietly disappears instead of breaking the page.
 */
export async function getGithubSummary(username: string): Promise<GithubSummary | null> {
  if (!username) return null;

  const [user, repos, calendar, achievements] = await Promise.all([
    getGithubUser(username),
    getGithubRepos(username),
    getContributions(username),
    getGithubAchievements(username),
  ]);
  if (!user.ok || !repos.ok) return null;

  const own = repos.data.filter((repo) => !repo.fork);
  const counts = new Map<string, number>();
  for (const repo of own) {
    if (repo.language) counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1);
  }
  const counted = [...counts.values()].reduce((sum, n) => sum + n, 0);
  const languages = [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 5)
    .map(([name, count]) => ({ name, count, percent: Math.round((count / counted) * 100) }));

  return {
    login: user.data.login,
    url: user.data.html_url,
    repos: user.data.public_repos,
    stars: own.reduce((sum, repo) => sum + repo.stargazers_count, 0),
    followers: user.data.followers,
    languages,
    calendar,
    active: activeThisWeek(repos.data),
    achievements,
  };
}
