const PR_URL =
  /^https:\/\/github\.com\/([a-z\d][a-z\d-]*)\/([a-z\d_.-]+)\/pull\/([1-9]\d*)\/?$/i;

export function githubPullRequest(url: string) {
  const [, owner, repo, number] = PR_URL.exec(url) ?? [];
  if (!owner || !repo || !number || repo === "." || repo === "..") {
    throw new Error(
      "Use a pull request URL like https://github.com/OWNER/REPO/pull/123."
    );
  }

  const repository = `${owner}/${repo}`;
  return {
    number,
    repository,
    url: `https://github.com/${repository}/pull/${number}`,
  };
}

export function object(value: unknown, label: string): Record<string, unknown> {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  throw new Error(`${label} must be an object.`);
}

export function text(value: unknown, label: string) {
  if (typeof value === "string" && value.trim()) {
    return value;
  }
  throw new Error(`${label} must be non-empty text.`);
}
