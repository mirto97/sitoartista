# PO checklist · release 0.1

Your manual steps, in order. Each takes a few minutes; Claude Code does everything else.

## 0.1-T2 · Before the first Claude Code session

**On your computer (once)**
- [ ] VS Code with the Claude Code extension, signed in.
- [ ] Git installed.
- [ ] Node.js, current LTS version.
- [ ] GitHub CLI installed and signed in: run `gh auth login` in a terminal.

**GitHub**
- [ ] Nothing to create by hand: prompt 0.1-T3 creates the private repo `sito-artista` from the kit folder.
- [ ] Rename the unzipped kit folder to `sito-artista` and open it in VS Code.
- [ ] `gh auth status` shows you logged in.

**Cloudflare**
- [ ] Create a free Cloudflare account (no card needed). Do not add the domain yet.

**Kit**
- [ ] Download `kit-0.1.zip` from the chat and unzip it in a folder you can find, e.g. `Documents/kit-0.1`.

**Tell the PM**
- [ ] Decisions D14 (repo visibility) and D15 (OK to move nameservers + your registrar's name).
- [ ] The domain.
- [ ] The name to show on the site (replaces `{{NOME_ARTISTA}}`).

Then run prompt `docs/prompts/0.1-T3.md`. When its PR is open, look it over and merge it into `dev`. Then run `0.1-T4.md` and merge its PR into `dev` too.

## 0.1-T5 · Connect Cloudflare (after T4 is merged into `dev`)
1. Cloudflare dashboard → **Workers & Pages** → **Create** → **Import a repository** → connect GitHub and pick the repo.
2. **Settings → Builds** has two tabs: **Production** and **Previews Base**.
3. Production tab: production branch `main`, build command `npm run build`, deploy command `npx wrangler deploy`.
4. Previews Base tab: **Builds for Preview branches** on, build command `npm run build`, preview command `npx wrangler preview`. This needs the empty `"previews": {}` block in `wrangler.jsonc` (ADR-001).
5. The build history has a **Production / Previews** selector to switch between the two lists.
6. Previews only work once the Worker has a production deployment, so the first `main` deploy (the v0.1 release PR) comes first; until then preview builds fail. Retrying an old build reuses its old settings — push a new commit instead.
7. Each branch gets its own Preview with a copy of the Previews Base build settings. If a branch build fails with 'name in your wrangler.jsonc must match', check that Preview's own Preview command is `npx wrangler preview`. Production tab → Branch control: Builds for non-production branches OFF. Only Previews build branches other than `main`; otherwise those branches run `wrangler versions upload` and fail with the 'name must match' error.
8. Production tab → Branch control must list no branch other than `main`. A branch listed there builds with production settings and fails.
9. Send the PM the production and preview URLs.
   Worker secrets (`SUPABASE_SECRET_KEY_DEV`, `RESEND_API_KEY`, `EMAIL_ARTISTA`) go in **Settings → Runtime variables and secrets** (for `dev` and Previews Base), never in the Build card's "Variables and secrets": that box is only visible to the build, so the Worker never sees them and `/api/*` answers 503 or sends no email.
10. If a merge into `dev` shows no 'Workers Builds' check on GitHub, Cloudflare missed the push: retrying an old build does not help; any new commit on `dev` triggers a fresh build. On GitHub the check may instead stay "queued" with no build in Cloudflare's Previews list (seen on 2026-10-21 for `5ede50e` and `ec657f7`); the fix is the same.

## 0.1-T6 · Domain (after D15 is approved)
1. Cloudflare dashboard → **Add a domain** → your domain → Free plan.
2. Check the imported DNS records: **keep every MX and TXT record** (email). Ask the PM if unsure before continuing.
3. At your registrar, replace the nameservers with the two Cloudflare gives you. Activation can take up to 24 hours.
4. When the domain shows **Active**: Worker → **Settings → Domains & Routes → Add → Custom domain** → your bare domain. Cloudflare refuses `www` as a second custom domain (0.5-T7), so do step 5 for it.
5. `www` redirect: DNS → add a **proxied** `AAAA` record named `www` with value `100::`, then Rules → Redirect Rules → the template **Redirect from WWW to root** (a Single Redirect).

Note: Cloudflare Email Routing and Resend own the `posta` and root mail records (MX, SPF, DKIM). Don't delete them.

## 0.1-T7 · Assets
- [ ] Produce A-0.1-01 (style board, Firefly) and A-0.1-02 (signature, Photoshop) from `docs/asset-briefs/`. Not blocking the release: the site uses text until they exist.

## 0.1-T8 · Release
- [ ] Run prompt `0.1-T8.md`. Check the domain shows "Lavori in corso" after you merge the release PR `dev` → `main`.
