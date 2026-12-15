# ADR-001 · Hosting: Cloudflare Workers with static assets

- **Status:** Accepted (PO, 2026-10-08) — decision log D1
- **Context:** Static Astro site; `main` must serve the domain and `dev` needs a free preview; €0 running cost.
- **Decision:** Deploy from GitHub with Cloudflare Workers Builds, serving the built site as static assets. `main` = production (domain), every other branch = preview version with a stable branch URL (`dev-<worker>.<subdomain>.workers.dev`).
- **Why:** Cloudflare now points new projects to Workers rather than Pages; static asset requests are free and unmetered; branch preview URLs and PR comments work like Pages. Pages remains a valid fallback (500 builds/month, 1 concurrent build, 20,000 files on the free plan).
- **Consequences:**
  - Every branch gets a preview build and a Cloudflare check on its PR; watch the monthly build count.
  - Preview URLs must send `X-Robots-Tag: noindex`.
  - Free-plan build limits for Workers Builds are confirmed when the project is connected (0.1-T5); if they block us, switch to Pages without code changes.
  - Preview builds use Cloudflare's Worker Previews (`wrangler preview`, open beta) and need an empty `previews` block in `wrangler.jsonc`; fallback is `wrangler versions upload`.
  - Previews only work once the Worker has a production deployment. Retrying an old build reuses its old settings; push a new commit instead.
  - Each branch gets its own Preview with a copy of the Previews Base build settings. If a branch build fails with 'name in your wrangler.jsonc must match', check that Preview's own Preview command is `npx wrangler preview`. Production tab → Branch control: Builds for non-production branches OFF. Only Previews build branches other than `main`; otherwise those branches run `wrangler versions upload` and fail with the 'name must match' error.
  - 0.2-T17: a Worker script (`src/worker/index.js`) now exists, scoped to `/api/*` only (`assets.run_worker_first: ["/api/*"]` in `wrangler.jsonc`). Every other path is still served as a static asset first (the custom 404 page, the preview `noindex` header — both unchanged); only a request under `/api/*` falls through to the Worker. The Worker runs on the free Workers plan — no change to the €0 running cost.
- **Sources:** developers.cloudflare.com — Pages limits; Workers preview URLs changelog (2025-07-23); Workers Builds branch control; Workers static assets — `run_worker_first` configuration.

## Domain (0.5-T7)
`ilariamassera.com` uses Cloudflare nameservers (active 2026-10-21) and is a Custom Domain on the `sito-artista` Worker (production, `main`), so it shows "Lavori in corso". Cloudflare refused `www.ilariamassera.com` as a second custom domain, so `www` is a proxied `AAAA 100::` record plus the Single Redirect "Redirect from WWW to root [Template]". Registration stays at Hostinger, with the transfer lock on.
