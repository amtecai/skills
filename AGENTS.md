# Repository Guidelines

## Project Structure

- `skills/` holds each skill in its own kebab-case folder. Each has a `SKILL.md` with YAML frontmatter (`name`, `description`) and Markdown guidance, plus any `references/`, `scripts/` and `evals/` it needs.
- `README.md` lists every skill as a bullet under a category heading.

## Install

```bash
npx skills add amtecai/skills -g
npx skills add amtecai/skills -g --skill council -y
```

Without `-g` the CLI installs into the current project. To edit a skill in place, symlink its folder: `ln -s "$PWD/skills/<name>" ~/.claude/skills/<name>`.

## Verify

The validator from [mblode/agent-skills](https://github.com/mblode/agent-skills) checks every mechanical rule (frontmatter, triggers, links, eval scenarios, README bullets). CI runs it on every pull request and push to `main`. Locally:

```bash
git clone --depth 1 https://github.com/mblode/agent-skills /tmp/agent-skills
/tmp/agent-skills/skills/agent-skills-creator/scripts/validate.sh --all --repo "$PWD"
```

CI also runs gitleaks over the full history.

## Rules

- This repository is public. Never add secrets, client names or client detail, internal URLs, staff-only paths or partner terms under NDA. Generic examples only (`octocat/example`, `apps/abc-orders`).
- No em dashes anywhere. Restructure with commas, colons, periods or parentheses.
- Add detail as a focused reference file listed in `SKILL.md`, not by growing `SKILL.md`. A file the `SKILL.md` does not list is never loaded.
- When adding or removing a skill, add or remove its README bullet.
- Commit messages: short, imperative, sentence case ("Add council skill").
