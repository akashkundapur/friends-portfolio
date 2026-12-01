import "server-only";
import { GITHUB_USERNAME, githubFetch } from "@/lib/github/rest";

export type ContributionDay = { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 };
export type ContributionCalendar = { total: number; weeks: ContributionDay[][] };

const LEVELS = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
} as const;

const QUERY = `
  query ($login: String!) {
    user(login: $login) {
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks { contributionDays { date contributionCount contributionLevel } }
        }
      }
    }
  }`;

type Response = {
  data?: {
    user: {
      contributionsCollection: {
        contributionCalendar: {
          totalContributions: number;
          weeks: {
            contributionDays: { date: string; contributionCount: number; contributionLevel: keyof typeof LEVELS }[];
          }[];
        };
      };
    } | null;
  };
};

/**
 * The last year of activity. GitHub only serves this through its GraphQL API, which always
 * needs a token, so without GITHUB_TOKEN this returns null and the section hides the heatmap.
 */
export async function getContributions(username: string): Promise<ContributionCalendar | null> {
  if (!process.env.GITHUB_TOKEN?.trim() || !GITHUB_USERNAME.test(username)) return null;

  try {
    const response = await githubFetch("/graphql", {
      method: "POST",
      body: JSON.stringify({ query: QUERY, variables: { login: username } }),
      headers: { "Content-Type": "application/json" },
      next: { revalidate: 3600, tags: ["github"] },
    });
    if (!response.ok) return null;

    const calendar = ((await response.json()) as Response).data?.user?.contributionsCollection
      .contributionCalendar;
    if (!calendar) return null;

    return {
      total: calendar.totalContributions,
      weeks: calendar.weeks.map((week) =>
        week.contributionDays.map((day) => ({
          date: day.date,
          count: day.contributionCount,
          level: LEVELS[day.contributionLevel] ?? 0,
        })),
      ),
    };
  } catch {
    return null;
  }
}
