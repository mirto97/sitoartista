# ADR-002 · Backend: Supabase free tier, two projects

- **Status:** Accepted (PO, 2026-10-08) — decision log D2. Implemented from 0.2.
- **Context:** Contact messages (0.2), accounts and roles (0.6), inbox (0.7), likes and rewards (0.8) need auth and a database. GitHub alone cannot do this.
- **Decision:** Supabase free tier: Postgres + auth + row-level security. Two projects: `dev` (preview) and `prod` (domain). Both projects run in **eu-west-1 (Ireland)** (0.2-T17; an earlier note in this project said Frankfurt — corrected here).
- **Free-tier facts:** 2 active projects, 500 MB database and 1 GB file storage per project, 50,000 monthly active users, commercial use allowed. **Free projects pause after 7 days of inactivity.**
- **Consequences:**
  - A scheduled GitHub Action runs `select 1` on both projects through their database connection strings, Monday and Thursday (fixed in 0.3-T1, D37; the API root refuses publishable keys since April 2026).
  - Migrations are versioned SQL files in `supabase/migrations/`, applied by GitHub Actions (`supabase-migrate.yml`) via `supabase db push --db-url`: to **dev** on every push to `dev` that touches `supabase/migrations/**` plus manual dispatch; to **prod** only on push to `main` (the PO's release merge, ADR-006) — never by manual dispatch (0.2-T16). Migrations are deployed only by the `supabase-migrate` Action; the Supabase GitHub integration stays disconnected on both projects (D36).
  - Only the per-project database URL is used for migrations (`SUPABASE_DB_URL_DEV`/`_PROD`, session pooler) — not an account-wide `SUPABASE_ACCESS_TOKEN` — and only publishable/secret API keys (`SUPABASE_PUBLISHABLE_KEY_DEV`/`_PROD`, `SUPABASE_SECRET_KEY_DEV`/`_PROD` in 0.2-T17), never the legacy `anon`/`service_role` JWTs, which Supabase is deprecating by the end of 2026.
  - `contact_messages` (0.2-T16) grants nothing to `anon` or `authenticated`, by RLS (enabled and forced, no policies) and by a direct `REVOKE` on the table — only `service_role` can insert or select, from the Worker endpoint (ADR-009). The same model applies to every table added for 0.6–0.8.
  - Painting images stay in the repo and on Cloudflare, not in Supabase storage.
  - Visitors' reference photos for commissions are kept in a private Storage bucket, `foto-commissioni`, written only by the Worker (D140).
  - Weekly database backup to the repo via GitHub Action (0.9), since free projects have no automatic backups.
  - Revisit if traffic or reliability needs outgrow the free plan (Pro is $25/month).
- **Source:** supabase.com/pricing, supabase.com/docs/guides/platform/free-project-pausing, supabase.com/docs/guides/api/api-keys, supabase.com/docs/reference/cli/supabase-db-push.
