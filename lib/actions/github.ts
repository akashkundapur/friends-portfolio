"use server";

import type { SupabaseClient } from "@supabase/supabase-js";
import { updateTag } from "next/cache";
import * as z from "zod";
import { check, ownerAction } from "@/lib/actions/owner-action";
import { getGithubRepos, type GithubRepo } from "@/lib/github/rest";
import { mergeRepoIntoProject, projectFromRepo } from "@/lib/github/sync";
import { githubUsername } from "@/lib/schemas";
import type { ServerSupabase } from "@/lib/supabase/server";
import type { Project } from "@/lib/types";

export async function saveGithubUsername(input: string) {
  return ownerAction("GitHub username saved", async (supabase) => {
    const username = githubUsername.parse(input);
    check(await supabase.from("profile").update({ github_username: username }).eq("id", 1));
    updateTag("github");
  });
}

/** Forgets the saved copy (kept for an hour) so the next look asks GitHub again. */
export async function refreshGithubList() {
  return ownerAction("List refreshed", async () => {
    updateTag("github");
  });
}

/**
 * Repositories always come from GitHub's own answer, looked up here on the server for
 * the username saved in the database. Nothing about a repository is taken from the browser.
 */
async function loadRepos(supabase: ServerSupabase): Promise<GithubRepo[]> {
  const { data } = check(await supabase.from("profile").select("github_username").eq("id", 1).single());
  const username = data?.github_username;
  if (!username) throw new Error("Save your GitHub username first.");

  const result = await getGithubRepos(username);
  if (!result.ok) throw new Error(result.message);
  return result.data;
}

const untyped = (supabase: ServerSupabase) => supabase as unknown as SupabaseClient;

export async function importRepos(repoIds: number[]) {
  return ownerAction("Imported", async (supabase) => {
    const ids = z.array(z.number().int().positive()).min(1).max(60).parse(repoIds);
    const repos = (await loadRepos(supabase)).filter((repo) => ids.includes(repo.id));
    if (repos.length === 0) throw new Error("Those repositories weren't found. Refresh the list and try again.");

    const db = untyped(supabase);
    const { data: known } = check(await db.from("projects").select("*").in("github_repo_id", ids));
    const byRepo = new Map<number, Project>((known as Project[]).map((p) => [p.github_repo_id!, p]));

    const { data: last } = check(
      await db.from("projects").select("sort_order").order("sort_order", { ascending: false }).limit(1),
    );
    let sortOrder = ((last?.[0]?.sort_order as number | undefined) ?? -1) + 1;

    let added = 0;
    let updated = 0;
    for (const repo of repos) {
      const existing = byRepo.get(repo.id);
      if (existing) {
        check(await db.from("projects").update(mergeRepoIntoProject(existing, repo, false)).eq("id", existing.id));
        updated++;
      } else {
        const fields = projectFromRepo(repo);
        check(
          await db.from("projects").insert({
            ...fields,
            source: "github",
            github_repo_id: repo.id,
            github_snapshot: fields,
            stars: repo.stargazers_count,
            sort_order: sortOrder++,
          }),
        );
        added++;
      }
    }

    return [
      added && `Imported ${added} ${added === 1 ? "project" : "projects"}`,
      updated && `refreshed ${updated}`,
    ]
      .filter(Boolean)
      .join(", ");
  });
}

export async function syncGithubProjects(overwrite: boolean) {
  return ownerAction("Synced", async (supabase) => {
    updateTag("github"); // ask GitHub afresh, not the saved copy
    const repos = new Map((await loadRepos(supabase)).map((repo) => [repo.id, repo]));

    const db = untyped(supabase);
    const { data } = check(await db.from("projects").select("*").not("github_repo_id", "is", null));
    const projects = data as Project[];
    if (projects.length === 0) throw new Error("Nothing to sync yet. Import a repository first.");

    let synced = 0;
    let missing = 0;
    for (const project of projects) {
      const repo = repos.get(project.github_repo_id!);
      if (!repo) {
        missing++;
        continue;
      }
      check(
        await db
          .from("projects")
          .update(mergeRepoIntoProject(project, repo, z.boolean().parse(overwrite)))
          .eq("id", project.id),
      );
      synced++;
    }

    return `Synced ${synced} ${synced === 1 ? "project" : "projects"}${
      missing ? `. ${missing} no longer on GitHub (left as they are)` : ""
    }`;
  });
}
