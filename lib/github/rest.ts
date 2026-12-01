import "server-only";

const API = "https://api.github.com";

/** GitHub's username rules. Checked before a name is ever put into a request address. */
export const GITHUB_USERNAME = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;

export type GithubRepo = {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  /** The "Website" box on the repository page: where people put their Vercel link. */
  homepage: string | null;
  language: string | null;
  topics: string[];
  stargazers_count: number;
  pushed_at: string;
  fork: boolean;
  archived: boolean;
};

export type GithubUser = {
  login: string;
  name: string | null;
  html_url: string;
  public_repos: number;
  followers: number;
};

export type GithubResult<T> = { ok: true; data: T } | { ok: false; message: string };

/** One place that talks to GitHub: adds the optional token and turns failures into plain words. */
export async function githubFetch(path: string, init: RequestInit & { next?: object } = {}) {
  const token = process.env.GITHUB_TOKEN?.trim();

  return fetch(`${API}${path}`, {
    ...init,
    headers: {
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "portfolio-template",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
    signal: AbortSignal.timeout(10_000),
  });
}

export function explainFailure(status: number, what: string): string {
  if (status === 404) return `GitHub has no ${what}. Check the spelling in Settings.`;
  if (status === 401) {
    return "GitHub rejected your GITHUB_TOKEN. Create a new one, or remove it to continue without.";
  }
  if (status === 403 || status === 429) {
    return "GitHub's request limit was reached. Add a GITHUB_TOKEN (see the setup guide) or try again in an hour.";
  }
  return `GitHub answered with an error (${status}). Try again in a moment.`;
}

async function getJson<T>(path: string, what: string): Promise<GithubResult<T>> {
  try {
    // Cached for an hour and tagged, so "Refresh" in the dashboard can expire it at once.
    const response = await githubFetch(path, { next: { revalidate: 3600, tags: ["github"] } });
    if (!response.ok) return { ok: false, message: explainFailure(response.status, what) };
    return { ok: true, data: (await response.json()) as T };
  } catch {
    return { ok: false, message: "Couldn't reach GitHub. Check your connection and try again." };
  }
}

export async function getGithubUser(username: string): Promise<GithubResult<GithubUser>> {
  if (!GITHUB_USERNAME.test(username)) return { ok: false, message: "That isn't a valid GitHub username." };

  const result = await getJson<GithubUser>(`/users/${username}`, `user called “${username}”`);
  if (!result.ok) return result;

  const { login, name, html_url, public_repos, followers } = result.data;
  return { ok: true, data: { login, name, html_url, public_repos, followers } };
}

/** The user's own public repositories, newest activity first (up to 100). */
export async function getGithubRepos(username: string): Promise<GithubResult<GithubRepo[]>> {
  if (!GITHUB_USERNAME.test(username)) return { ok: false, message: "That isn't a valid GitHub username." };

  const result = await getJson<GithubRepo[]>(
    `/users/${username}/repos?per_page=100&sort=pushed&type=owner`,
    `user called “${username}”`,
  );
  if (!result.ok) return result;

  return {
    ok: true,
    data: result.data.map((repo) => ({
      id: repo.id,
      name: repo.name,
      description: repo.description,
      html_url: repo.html_url,
      homepage: repo.homepage,
      language: repo.language,
      topics: repo.topics ?? [],
      stargazers_count: repo.stargazers_count,
      pushed_at: repo.pushed_at,
      fork: repo.fork,
      archived: repo.archived,
    })),
  };
}
