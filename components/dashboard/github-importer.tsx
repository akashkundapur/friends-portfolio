"use client";

import { KeyRound, Lightbulb, RefreshCw, Search, Star, TriangleAlert } from "lucide-react";
import { useMemo, useState } from "react";
import { Panel } from "@/components/dashboard/page-header";
import { useAction } from "@/components/dashboard/use-action";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import type { TokenStatus } from "@/lib/github/rest";
import {
  importRepos,
  refreshGithubList,
  saveGithubUsername,
  syncGithubProjects,
} from "@/lib/actions/github";

/** The few repository facts the page needs (nothing else is sent to the browser). */
export type RepoCard = {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  pushed_at: string;
  fork: boolean;
  archived: boolean;
  private: boolean;
  owner: string;
};

/** One plain sentence about the token, so a missing private repository can be explained. */
function tokenMessage(status: TokenStatus): { problem: boolean; text: string } {
  // Only a token that is broken or belongs to someone else is a "problem" (shown in red).
  // Having no token, or no private repositories, is perfectly normal.
  switch (status.state) {
    case "none":
      return { problem: false, text: "No GITHUB_TOKEN is set, so only public repositories are listed. That is fine unless you want to import a private one (README, Step 10)." };
    case "rejected":
      return { problem: true, text: "GitHub rejected your GITHUB_TOKEN (expired, revoked or mistyped). Create a new one, update it in Vercel and Redeploy." };
    case "unreachable":
      return { problem: false, text: "Couldn't reach GitHub to check your token. Try again in a minute." };
    case "other-account":
      return {
        problem: true,
        text: `Your token belongs to @${status.login}, but the username above is a different account. Private repositories are only listed for the token's own account. Use a token made while signed in as that account.`,
      };
    case "ok":
      return status.privateCount > 0
        ? { problem: false, text: `Token OK (@${status.login}). ${status.privateCount} private ${status.privateCount === 1 ? "repository" : "repositories"} found and listed below.` }
        : {
            problem: false,
            text: `Token OK (@${status.login}). It can't see any private repositories, which is normal if you don't have any: all your public repositories are listed below. Only if you expected a private one: edit the token on GitHub, set Repository access to "Only select repositories" (tick that repository) or "All repositories", and reload this page. For an organisation's repository, the token's Resource owner must be that organisation.`,
          };
  }
}

const date = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });

export function GithubImporter({
  username,
  repos,
  error,
  tokenStatus,
  importedIds,
}: {
  username: string;
  repos: RepoCard[] | null;
  error: string | null;
  /** What GitHub says about GITHUB_TOKEN (null when no username is saved yet). */
  tokenStatus: TokenStatus | null;
  /** GitHub repository ids that already have a project. */
  importedIds: number[];
}) {
  const { pending, run } = useAction();
  const [name, setName] = useState(username);
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [overwrite, setOverwrite] = useState(false);
  const imported = useMemo(() => new Set(importedIds), [importedIds]);

  const visible = useMemo(
    () =>
      (repos ?? []).filter(
        (repo) =>
          (showAll || (!repo.fork && !repo.archived)) &&
          `${repo.name} ${repo.description ?? ""} ${repo.language ?? ""}`
            .toLowerCase()
            .includes(query.trim().toLowerCase()),
      ),
    [repos, showAll, query],
  );
  const toggle = (id: number, on: boolean) =>
    setSelected((current) => {
      const next = new Set(current);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });

  return (
    <div className="space-y-5">
      <Panel
        title="Your GitHub account"
        description={
          (repos ?? []).some((repo) => repo.private)
            ? "Public and private repositories, including ones in organisations you belong to. Nothing is changed on GitHub. A private project shows only its name and description on your site; its code link is hidden."
            : "Public repositories. Nothing is changed on GitHub. To also list private ones, give your GITHUB_TOKEN access to them (see the README, Step 10)."
        }
      >
        <form
          className="flex flex-wrap items-end gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            run(() => saveGithubUsername(name));
          }}
        >
          <div className="min-w-48 flex-1 space-y-2">
            <Label htmlFor="github-username">GitHub username</Label>
            <Input
              id="github-username"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="octocat"
              autoCapitalize="none"
              autoCorrect="off"
            />
          </div>
          <Button type="submit" size="lg" disabled={pending}>
            {username ? "Save username" : "Connect"}
          </Button>
        </form>
      </Panel>

      {tokenStatus && (
        <Alert variant={tokenMessage(tokenStatus).problem ? "destructive" : "default"}>
          <KeyRound aria-hidden />
          <AlertDescription>
            <strong>GitHub token: </strong>
            {tokenMessage(tokenStatus).text}
          </AlertDescription>
        </Alert>
      )}

      <Alert>
        <Lightbulb aria-hidden />
        <AlertDescription>
          Add your Vercel link in your GitHub repo&apos;s <strong>Website</strong> field (the gear next
          to <em>About</em> on the repository page). It becomes the project&apos;s live link, and we
          take a screenshot of it as the picture.
        </AlertDescription>
      </Alert>

      {error && (
        <Alert variant="destructive">
          <TriangleAlert aria-hidden />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {importedIds.length > 0 && (
        <Panel
          title="Keep imported projects up to date"
          description={`${importedIds.length} ${importedIds.length === 1 ? "project is" : "projects are"} linked to GitHub. Syncing refreshes star counts and anything you haven't edited, and keeps the parts you changed by hand.`}
        >
          <div className="flex flex-wrap items-center gap-4">
            <Button size="lg" disabled={pending} onClick={() => run(() => syncGithubProjects(overwrite))}>
              <RefreshCw aria-hidden className={pending ? "animate-spin" : ""} /> Sync now
            </Button>
            <div className="flex items-center gap-2">
              <Switch id="overwrite" checked={overwrite} onCheckedChange={setOverwrite} />
              <Label htmlFor="overwrite">Overwrite my edits with GitHub&apos;s text</Label>
            </div>
          </div>
        </Panel>
      )}

      {repos && (
        <Panel
          title={`Your repositories (${visible.length})`}
          description="Tick the ones you want on your portfolio. Re-importing one you already have refreshes it."
        >
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-48 flex-1">
              <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                aria-label="Search repositories"
                placeholder="Search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="pl-9"
              />
            </div>
            <div className="flex items-center gap-2">
              <Switch id="show-all" checked={showAll} onCheckedChange={setShowAll} />
              <Label htmlFor="show-all">Show forks &amp; archived</Label>
            </div>
            <Button
              variant="outline"
              disabled={pending}
              onClick={() => run(() => refreshGithubList())}
            >
              <RefreshCw aria-hidden /> Refresh list
            </Button>
            <Button
              variant="outline"
              onClick={() => setSelected(new Set(visible.filter((r) => !imported.has(r.id)).map((r) => r.id)))}
            >
              Select all new
            </Button>
          </div>

          {visible.length === 0 ? (
            <p className="py-6 text-center text-muted-foreground">
              {repos.length === 0 ? "This account has no public repositories yet." : "No repositories match."}
            </p>
          ) : (
            <ul className="grid gap-3 md:grid-cols-2">
              {visible.map((repo) => {
                const id = `repo-${repo.id}`;
                return (
                  <li key={repo.id}>
                    <label
                      htmlFor={id}
                      className="flex h-full cursor-pointer gap-3 rounded-2xl border p-4 transition has-data-[state=checked]:border-primary has-data-[state=checked]:bg-primary/5 hover:bg-muted/50"
                    >
                      <Checkbox
                        id={id}
                        checked={selected.has(repo.id)}
                        onCheckedChange={(on) => toggle(repo.id, on === true)}
                        className="mt-1"
                      />
                      <span className="min-w-0 flex-1 space-y-1.5">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold break-all">{repo.name}</span>
                          {imported.has(repo.id) && (
                            <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">
                              Imported
                            </span>
                          )}
                          {repo.owner && repo.owner.toLowerCase() !== username.toLowerCase() && (
                            <span className="text-xs text-muted-foreground">{repo.owner}/</span>
                          )}
                          {repo.private && <span className="text-xs font-medium text-amber-600 dark:text-amber-400">private</span>}
                          {repo.fork && <span className="text-xs text-muted-foreground">fork</span>}
                          {repo.archived && <span className="text-xs text-muted-foreground">archived</span>}
                        </span>
                        <span className="line-clamp-2 block text-sm text-muted-foreground">
                          {repo.description || "No description on GitHub."}
                        </span>
                        <span className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                          {repo.language && <span className="font-medium text-foreground">{repo.language}</span>}
                          <span className="inline-flex items-center gap-1">
                            <Star aria-hidden className="size-3" /> {repo.stargazers_count}
                            <span className="sr-only"> stars</span>
                          </span>
                          <span>Updated {date.format(new Date(repo.pushed_at))}</span>
                        </span>
                        {repo.homepage ? (
                          <span className="block text-xs break-all text-accent-ink">Live: {repo.homepage}</span>
                        ) : (
                          <span className="block text-xs text-muted-foreground">No Website set on GitHub</span>
                        )}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
      )}

      {selected.size > 0 && (
        <div className="sticky bottom-24 z-10 flex justify-end md:bottom-4">
          <Button
            size="lg"
            disabled={pending}
            className="shadow-xl shadow-black/30"
            onClick={() => run(() => importRepos([...selected]), () => setSelected(new Set()))}
          >
            Import {selected.size} {selected.size === 1 ? "project" : "projects"}
          </Button>
        </div>
      )}
    </div>
  );
}
