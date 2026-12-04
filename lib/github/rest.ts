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
  /** Only ever true in the owner's dashboard list; the public site never sees private repositories. */
  private: boolean;
  /** Who owns it: the user, or an organisation (only the owner-only list includes those). */
  owner: string;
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

/** GitHub returns repositories 100 at a time. We read up to three pages, so up to 300. */
const PAGE_SIZE = 100;
const MAX_PAGES = 3;

/** The user's own public repositories, newest activity first (up to 300). */
export async function getGithubRepos(username: string): Promise<GithubResult<GithubRepo[]>> {
  if (!GITHUB_USERNAME.test(username)) return { ok: false, message: "That isn't a valid GitHub username." };

  const repos: GithubRepo[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const result = await getJson<GithubRepo[]>(
      `/users/${username}/repos?per_page=${PAGE_SIZE}&sort=pushed&type=owner&page=${page}`,
      `user called “${username}”`,
    );
    // A failure on the first page is an error; on a later page we keep what we already have.
    if (!result.ok) return page === 1 ? result : { ok: true, data: repos.map(toRepo) };
    repos.push(...result.data);
    if (result.data.length < PAGE_SIZE) break;
  }

  return { ok: true, data: repos.map(toRepo) };
}

/** Keeps only the fields we use from one of GitHub's repository objects. */
function toRepo(repo: GithubRepo & { owner?: unknown }): GithubRepo {
  const owner = (repo.owner as { login?: string } | undefined)?.login;
  return {
    owner: typeof owner === "string" ? owner : "",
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
    private: repo.private === true,
  };
}

/** Repositories you own, ones you collaborate on, and ones in organisations you belong to. */
const OWNER_AFFILIATION = "owner,collaborator,organization_member";

export type TokenStatus =
  | { state: "none" }
  | { state: "rejected" }
  | { state: "unreachable" }
  | { state: "other-account"; login: string }
  | { state: "ok"; login: string; privateCount: number };

/**
 * What GitHub says about GITHUB_TOKEN, for the dashboard: is it set, accepted, the right
 * account's, and can it see any private repositories? Shown only to the owner. Never cached.
 */
export async function getTokenStatus(username: string): Promise<TokenStatus> {
  if (!process.env.GITHUB_TOKEN?.trim()) return { state: "none" };

  try {
    const me = await githubFetch("/user", { cache: "no-store" });
    if (me.status === 401 || me.status === 403) return { state: "rejected" };
    if (!me.ok) return { state: "unreachable" };

    const login = ((await me.json()) as { login?: string }).login ?? "";
    if (login.toLowerCase() !== username.toLowerCase()) return { state: "other-account", login };

    const response = await githubFetch(
      `/user/repos?per_page=${PAGE_SIZE}&affiliation=${OWNER_AFFILIATION}&visibility=private`,
      { cache: "no-store" },
    );
    const privateRepos = response.ok ? ((await response.json()) as unknown[]) : [];
    return { state: "ok", login, privateCount: privateRepos.length };
  } catch {
    return { state: "unreachable" };
  }
}

/**
 * The owner's own repositories for the dashboard importer, private ones included when
 * GITHUB_TOKEN can see them. GitHub only lists private repositories through the signed-in
 * user's own endpoint, and only for the account the token belongs to, so this checks the token's
 * owner matches the saved username. Anything else falls back to the public list.
 * Never cached, and never used for the public site.
 */
export async function getOwnerRepos(username: string): Promise<GithubResult<GithubRepo[]>> {
  if (!GITHUB_USERNAME.test(username)) return { ok: false, message: "That isn't a valid GitHub username." };

  if (process.env.GITHUB_TOKEN?.trim()) {
    try {
      const me = await githubFetch("/user", { cache: "no-store" });
      const login = me.ok ? (((await me.json()) as { login?: string }).login ?? "") : "";
      if (login.toLowerCase() === username.toLowerCase()) {
        const repos: GithubRepo[] = [];
        for (let page = 1; page <= MAX_PAGES; page++) {
          const response = await githubFetch(
            `/user/repos?per_page=${PAGE_SIZE}&sort=pushed&affiliation=${OWNER_AFFILIATION}&visibility=all&page=${page}`,
            { cache: "no-store" },
          );
          if (!response.ok) break;
          const batch = (await response.json()) as GithubRepo[];
          repos.push(...batch);
          if (batch.length < PAGE_SIZE) break;
        }
        if (repos.length > 0) return { ok: true, data: repos.map(toRepo) };
      }
    } catch {
      // Fall through to the public list.
    }
  }
  return getGithubRepos(username);
}
