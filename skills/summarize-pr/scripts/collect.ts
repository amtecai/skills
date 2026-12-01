#!/usr/bin/env bun

import { stat } from "node:fs/promises";
import { join } from "node:path";

import { githubPullRequest, object, text } from "./github-pr";

const REFS = "baseRefOid,headRefOid";
const FIELDS = `${REFS},additions,author,baseRefName,body,changedFiles,deletions,files,headRefName,isDraft,reviewDecision,state,statusCheckRollup,title`;

async function gh(args: string[]) {
  const proc = Bun.spawn(["gh", "pr", ...args], {
    env: { ...Bun.env, GH_HOST: "github.com" },
    stderr: "ignore",
    stdout: "pipe",
  });
  const [output, exit] = await Promise.all([
    new Response(proc.stdout).text(),
    proc.exited,
  ]);
  if (exit !== 0) {
    throw new Error(
      `gh pr ${args[0]} failed (exit ${exit}). Check GitHub CLI authentication and access to the PR.`
    );
  }
  return output;
}

try {
  const [url, directory, ...extra] = Bun.argv.slice(2);
  if (!url || !directory || extra.length) {
    throw new Error("Usage: bun collect.ts GITHUB_PR_URL OUTPUT_DIRECTORY");
  }
  const pr = githubPullRequest(url);
  if (!(await stat(directory)).isDirectory()) {
    throw new Error("Create an output directory before collecting the PR.");
  }

  const target = [pr.number, "--repo", pr.repository];
  const metadata = object(
    JSON.parse(await gh(["view", ...target, "--json", FIELDS])),
    "GitHub metadata"
  );
  const base = text(metadata.baseRefOid, "Base commit");
  const head = text(metadata.headRefOid, "Head commit");
  const capturedAt = new Date().toISOString();
  const patch = await gh(["diff", ...target, "--color", "never"]);
  const current = object(
    JSON.parse(await gh(["view", ...target, "--json", REFS])),
    "GitHub refs"
  );
  if (base !== current.baseRefOid || head !== current.headRefOid) {
    throw new Error(
      "The PR changed while collecting it. Collect it again before writing the overview."
    );
  }
  await Promise.all([
    Bun.write(
      join(directory, "pull-request.json"),
      JSON.stringify({ ...metadata, url: pr.url, capturedAt }, null, 2)
    ),
    Bun.write(join(directory, "changes.diff"), patch),
  ]);
} catch (error) {
  process.stderr.write(
    `${error instanceof Error ? error.message : "Could not collect the pull request."}\n`
  );
  process.exitCode = 1;
}
