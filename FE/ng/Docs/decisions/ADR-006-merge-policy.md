# ADR-006 · Merge policy: Claude Code may merge into `dev`

- **Status:** Accepted (PO, 2026-10-08) — decision log D17
- **Context:** GitHub auto-merge is not available on private repositories on the free plan, so every PR into `dev` previously needed a manual PO merge, even once CI was green. This slowed down routine, low-risk work.
- **Decision:** From 0.1-T4 on, Claude Code merges its own PRs into `dev` (squash, delete branch) once CI is green and every acceptance criterion in the prompt is met. Claude Code never merges into `main`; release PRs (`dev` → `main`) are merged only by the PO.
- Dependabot PRs (0.2-T20) target `dev` like any other PR, are never auto-merged, and are merged by Claude Code in a session once every check is green, under this same policy.
- **Safeguards** (hardened in 0.1-T4b after a PM review found gaps in the first pass):
  - `.claude/settings.json` keeps a first layer of deny rules for the common forms of pushing to, merging into, rebasing onto, or deleting `main`.
  - A single `PreToolUse` hook, `.claude/hooks/main-guard.js`, is the real enforcement layer and runs on every Bash call:
    - **git push**: parses every top-level sub-command (splitting on `&&`, `||`, `;`, `|`), resolves the git subcommand past global flags (`-C <path>`, `-c k=v`, ...), and blocks any push whose destination is `main` in any form — `<src>:main`, `<src>:refs/heads/main`, a bare `main` refspec, `+main`, `:main` / `--delete main`, `--all`, `--mirror`, or a bare `git push` / `git push <remote>` while the current branch (or its upstream) is `main`.
    - **gh pr merge** (and the `gh api …/pulls/N/merge` REST form): looks up the PR's base branch *and* `statusCheckRollup` via `gh pr view`, and blocks the merge unless the base is `dev` and every status check has completed successfully; the denial names the failing or pending check. `--admin` is always blocked regardless of base or CI status.
    - **wrangler deploy**: blocks `wrangler deploy` and `wrangler versions deploy` (which publish straight to production), while leaving `wrangler dev` and `wrangler versions upload` allowed. Production is published only by Cloudflare building `main`.
    - **wrangler secret** (0.2-T17): blocks `wrangler secret …` and `wrangler versions secret …` in every form the hook already parses (chains, `npx`, global-flag prefixes). Worker secrets (`SUPABASE_SECRET_KEY_DEV`/`_PROD`, ADR-009) are set only by the PO in the Cloudflare dashboard; Claude Code never sees, prints or sets them. `wrangler preview secret put` / `wrangler preview base-config secret put` (Preview-only secrets, a lower-risk, non-production mechanism, ADR-009) are deliberately left unblocked — the PO still sets these themselves, but the hook's scope here is production secrets.
  - Fail-closed: if the hook cannot cleanly parse a command that looks like a git push, a PR merge, or a wrangler deploy, it denies rather than guesses. Commands unrelated to any of the three are always allowed.
  - A table-driven test suite (`.claude/hooks/main-guard.test.mjs`, run via `npm test`) covers both the blocked and the allowed cases, and runs in CI on every PR.
- **Consequence:** The PO reviews `dev` on the preview URL after each merge and can ask for a fix or revert if something looks wrong. The hook is a heuristic command-line parser, not a full shell — it does not defend against subshells, backticks, or deliberately obfuscated quoting; it is scoped to the realistic accident/habit cases, not a determined adversary with shell access.

## Amendment · D181 (PO, 2026-10-29)

- **Context:** 0.7's goal is that Ilaria publishes from the site alone (D177). Today any change reaches the domain only through a release PR `dev` → `main` merged by the PO.
- **Decision:** content changes made in the artist area get an automated, validated lane to production that needs no PO merge. Code, workflows and configuration still reach `main` only through release PRs merged by the PO, and Claude Code still never pushes to or merges into `main`.
- **Open:** the lane's design (content-only commits validated by an Action, or paintings moved to the database) is ADR-013, decided at the 0.7 kick-off before any 0.7 code. Until ADR-013 is accepted this ADR applies unchanged, and the `main-guard` hook stays as it is.
