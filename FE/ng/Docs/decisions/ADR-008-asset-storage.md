# ADR-008 · Asset storage: 4K masters in Git

- **Status:** Accepted (PO, 2026-10-09) — decision log D30.
- **Context:** Firefly (Gemini 3.1, Nano Banana 2, 4K) delivers PNG masters of about 17–20 MB. GitHub warns on files over 50 MiB and blocks files over 100 MiB without Git LFS. The free Git LFS quota depends on account age (1 GiB or 10 GiB), and every CI download counts against it. Cloudflare Workers serve static assets up to 25 MiB per file.
- **Decision:** Approved masters stay in normal Git, committed exactly as provided (PNG). No Git LFS. Masters never ship; the build generates the web sizes.
- **Safeguards:** `npm run check:sizes` runs in CI. It fails on any file in `assets/` over 50 MiB or in `dist/` over 25 MiB, reports the repo size from `git count-objects` on a full clone, and warns above 1 GB.
- **Consequences:** Replaced masters stay in the Git history. If the repo passes 1 GB, revisit: masters outside Git, or Git LFS.
- **Sources:** docs.github.com (About large files on GitHub; Git LFS billing); developers.cloudflare.com/workers/platform/limits.
