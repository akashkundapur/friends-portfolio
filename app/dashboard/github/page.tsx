import { GithubImporter, type RepoCard } from "@/components/dashboard/github-importer";
import { PageHeader } from "@/components/dashboard/page-header";
import { requireOwner } from "@/lib/auth";
import { getDashboardProfile } from "@/lib/data/dashboard";
import { getOwnerRepos, getTokenStatus } from "@/lib/github/rest";

export default async function GithubPage() {
  const { supabase } = await requireOwner();
  const profile = await getDashboardProfile(supabase);

  const [result, tokenStatus, linked] = await Promise.all([
    profile.github_username ? getOwnerRepos(profile.github_username) : null,
    profile.github_username ? getTokenStatus(profile.github_username) : null,
    supabase.from("projects").select("github_repo_id").not("github_repo_id", "is", null),
  ]);

  const repos: RepoCard[] | null = result?.ok
    ? result.data.map((repo) => ({
        id: repo.id,
        name: repo.name,
        description: repo.description,
        html_url: repo.html_url,
        homepage: repo.homepage,
        language: repo.language,
        stargazers_count: repo.stargazers_count,
        pushed_at: repo.pushed_at,
        fork: repo.fork,
        archived: repo.archived,
        private: repo.private,
        owner: repo.owner,
      }))
    : null;

  return (
    <>
      <PageHeader
        title="Import from GitHub"
        description="Turn your repositories into portfolio projects in a few taps."
      />
      <GithubImporter
        username={profile.github_username}
        repos={repos}
        error={result && !result.ok ? result.message : null}
        tokenStatus={tokenStatus}
        importedIds={(linked.data ?? []).map((row) => row.github_repo_id as number)}
      />
    </>
  );
}
