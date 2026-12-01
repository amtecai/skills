#!/usr/bin/env bun

import { githubPullRequest, object, text } from "./github-pr";

const escape = Bun.escapeHTML;

function count(value: unknown, label: string) {
  if (typeof value === "number" && Number.isSafeInteger(value) && value >= 0) {
    return value;
  }
  throw new Error(`${label} must be a non-negative integer.`);
}

function list(value: unknown, label: string): unknown[] {
  if (Array.isArray(value)) {
    return value;
  }
  throw new Error(`${label} must be an array.`);
}

function section(label: string, value: unknown) {
  const items = list(value, label).map(
    (item) => `<li>${escape(text(item, label))}</li>`
  );
  return items.length
    ? `<section><h2>${label}</h2><ul>${items.join("")}</ul></section>`
    : "";
}

try {
  const [metadataPath, notesPath, ...extra] = Bun.argv.slice(2);
  if (!metadataPath || !notesPath || extra.length) {
    throw new Error("Usage: bun render.ts PULL_REQUEST_JSON NOTES_JSON");
  }

  const pr = object(await Bun.file(metadataPath).json(), "Pull request");
  const notes = object(await Bun.file(notesPath).json(), "Notes");
  const { number, repository, url } = githubPullRequest(
    text(pr.url, "Pull request URL")
  );
  const title = escape(text(pr.title, "Pull request title"));
  const head = escape(text(pr.headRefOid, "Head commit"));
  const summary = escape(text(notes.summary, "Summary"));
  const state = pr.isDraft === true ? "Draft" : escape(text(pr.state, "State"));
  const review = pr.reviewDecision
    ? escape(text(pr.reviewDecision, "Review decision").replaceAll("_", " "))
    : "No review decision recorded";

  const checks = list(pr.statusCheckRollup, "GitHub checks").map((item) => {
    const check = object(item, "Check");
    const name = escape(text(check.name ?? check.context, "Check name"));
    const status = escape(
      text(
        check.conclusion || check.status || check.state,
        "Check status"
      ).replaceAll("_", " ")
    );
    return `<li><strong>${status}</strong> <span>${name}</span></li>`;
  });
  const files = list(pr.files, "Changed files").map((item) => {
    const file = object(item, "File");
    return `<li><code>${escape(text(file.path, "File path"))}</code> <span class="secondary">+${count(file.additions, "File additions")} / −${count(file.deletions, "File deletions")}</span></li>`;
  });
  const fileCount = count(pr.changedFiles, "Changed file count");

  process.stdout.write(`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>${title} | Pull request overview</title>
<style>
  :root { color-scheme: light; font: 100%/1.55 system-ui, sans-serif; color: #1b1b1b; background: #f9f9fa; }
  body { margin: 0; }
  main { max-width: 70ch; margin-inline: auto; padding: clamp(1.5rem, 5vw, 3rem); overflow-wrap: anywhere; }
  a { color: #4250b4; text-underline-offset: .18em; }
  h1 { font-size: clamp(1.8rem, 5vw, 2.75rem); line-height: 1.1; margin: .4em 0; }
  h2 { font-size: 1.25rem; margin: 0 0 .4rem; }
  p { margin: .5rem 0; }
  header p:last-child { font-size: 1.125rem; margin-block-start: 1.25rem; }
  section, main > details { margin-block-start: 1.75rem; }
  li + li { margin-block-start: .4rem; }
  ul { padding-inline-start: 1.25rem; margin-block: .65rem; }
  summary { cursor: pointer; font-weight: 650; padding-block: .6rem; }
  code, .secondary { font-variant-numeric: tabular-nums; }
  .secondary, footer { color: #5c5c5e; }
  footer { margin-block-start: 2rem; }
</style>
</head>
<body>
<main>
  <header>
    <a href="${url}">${repository} #${number} on GitHub</a>
    <h1>${title}</h1>
    <p class="secondary">${state} · ${escape(text(pr.headRefName, "Head branch"))} → ${escape(text(pr.baseRefName, "Base branch"))} · ${fileCount} changed files (+${count(pr.additions, "Additions")} / −${count(pr.deletions, "Deletions")})</p>
    <p>${summary}</p>
  </header>
  ${section("What changed", notes.changes)}
  ${section("Where to review", notes.review)}
  ${section("Suggested verification", notes.verify)}
  <section>
    <h2>Recorded on GitHub</h2>
    <p>${review}. <a href="${url}/checks">Open checks on GitHub</a></p>
    ${checks.length ? `<details><summary>Show ${checks.length} check results</summary><ul>${checks.join("")}</ul></details>` : "<p>No checks were reported in this snapshot.</p>"}
  </section>
  <details>
    <summary>Show changed files (${files.length})</summary>
    <p><a href="${url}/files">Open the diff on GitHub</a></p>
    ${files.length < fileCount ? `<p>This snapshot lists ${files.length} of ${fileCount} files. See GitHub for the rest.</p>` : ""}
    ${files.length ? `<ul>${files.join("")}</ul>` : ""}
  </details>
  <footer>Collected ${escape(text(pr.capturedAt, "Capture time"))} at head <code>${head}</code>.</footer>
</main>
</body>
</html>
`);
} catch (error) {
  process.stderr.write(
    `${error instanceof Error ? error.message : "Could not render the pull request overview."}\n`
  );
  process.exitCode = 1;
}
