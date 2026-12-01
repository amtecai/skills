<div align="center">

# Amtec AI skills

**Skills our agents load every day at Amtec AI, published for yours.**

Each skill is a folder with a `SKILL.md`. Claude Code, Codex and other coding agents read it when a job calls for it.

<p align="center">
  <a href="https://www.skills.sh/amtecai/skills">
    <img src="https://img.shields.io/endpoint?url=https%3A%2F%2Fwww.skills.sh%2Fapi%2Fbadge%2Famtecai%2Fskills&label=installs" />
  </a>
  <a href="https://github.com/amtecai/skills/blob/main/LICENSE.md">
    <img src="https://img.shields.io/github/license/amtecai/skills?style=flat&colorA=000000&colorB=000000" />
  </a>
</p>

</div>

## Install

```bash
npx skills add amtecai/skills -g
```

One skill:

```bash
npx skills add amtecai/skills -g --skill council
```

Leave out `-g` to install into the current project instead of your user folder.

## Skills

### Review

- **[council](./skills/council/SKILL.md)**: Reviews a build with more than one model family, keeps only the findings a rerun proves and scores it out of 10.
- **[summarize-pr](./skills/summarize-pr/SKILL.md)**: Turns a GitHub pull request into a standalone HTML overview with a review checklist.

### Shipping

- **[full-send](./skills/full-send/SKILL.md)**: Takes a change to a merged pull request with nobody watching: proves it, files it, babysits CI and review, and merges at the checked commit.

### Sources

- **[save-md](./skills/save-md/SKILL.md)**: Saves a named source to Markdown in full, with where it came from.

## More

These build on the general library at [mblode/agent-skills](https://github.com/mblode/agent-skills). Planning, tidy and pr-babysitter live there. The guide that explains how we use them is at [amtecai.com/field-guide](https://amtecai.com/field-guide).

## License

MIT. See [LICENSE.md](LICENSE.md). `council` adapts two MIT-licensed works and carries their notices in its own [LICENSE](skills/council/LICENSE). `full-send` adapts Theo Browne's tstack and carries its notice in its own [LICENSE](skills/full-send/LICENSE).

---

Made by [Amtec AI](https://amtecai.com)
