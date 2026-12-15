# ADR-005 · Repo visibility and protecting `main`

- **Status:** Proposed — needs PO decision (D14)
- **Context:** On GitHub Free, branch protection and rulesets are enforced only on public repositories; on private repos they are not available.
- **Options:**
  - **(a) Private repo, `main` guarded by tooling — recommended, €0.** Claude Code is blocked from pushing to or merging into `main` by deny rules in `.claude/settings.json`; Cloudflare deploys production only from `main`; only the PO merges release PRs.
  - (b) Public repo: protection enforced by GitHub, but the code and full-size painting files are downloadable by anyone.
  - (c) Private repo + GitHub Pro (paid): enforced protection, private files.
- **Consequences of (a):** a human with write access could still push to `main` by hand; acceptable because the PO is the only human with write access. Revisit if more people join.
- **Source:** GitHub plan comparison (branch protection on private repos requires a paid plan).
