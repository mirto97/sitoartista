# Release plan 0.1 → 1.0 (summary)

The living, detailed plan is the PO/PM doc "Artist Website — Release Plan 0.1 → 1.0" on claude.ai. This file is the repo summary; when they differ, the release files in `docs/releases/` win for the current release.

Approved by the PO on 2026-10-08.

| Release | Name | Goal | Done when |
| --- | --- | --- | --- |
| 0.1 | Fondamenta | Empty but real site deployed from GitHub, with working rules | Push to `dev` updates the preview; `main` serves the domain with "Lavori in corso"; PO approves CLAUDE.md |
| 0.2 | La casa | Home, fly-in, hall with three exits, contact popup | A visitor enters the house, reaches the hall's three exits and sends a message that is stored (D29) |
| 0.3 | I miei quadri | Gallery hallway, upload Action, quick menu, "Vedi" zoom | A file dropped in `uploads/inbox` appears in the hallway with no manual coding |
| 0.4 | I miei quadri in vendita | White wall, zoom navigation, cart → purchase request | A visitor finds a painting for sale and sends a purchase request that is stored (email from the demo release, D29) |
| 0.5 | Dimmi il tuo quadro | 10-question commission journey with self-drawing painting. The easel paints the visitor's own photo; live indicative price (D115, D116); zoom on every painting for sale (D139). | A visitor completes all 10 questions and a readable request is stored. Demo release (D22, D29): domain moved to Cloudflare, Resend verified, stored requests email the artist |
| 0.5.5 | Dimmi il tuo quadro, sistemato | Fixes to the 0.5 journey found by the PO on 2026-10-26: resume the saved painting, a clear ending, the photo prepared at Q2, the painted preview stored with the request (D158–D170) | The visitor can always get back to their painting, and Ilaria receives both the photo and the painted preview |
| 0.5.6 | I miei quadri, rivisto | Ilaria's demo feedback (2026-10-28): "Salta a…" open from the start as a picture grid, filters that change the hallway, tags, one photo per painting with the original in an archive outside the site, the library sheet (D172–D176, D182) | A visitor jumps to any painting from its picture and filters the hallway; one photo per painting serves both rooms |
| 0.6 | Account | Login popup, roles, profile, offline-safe saving; **home workshop**; white-wall "Vedi" view and details panel and "Salta a…" (D201), hint moved into the account (D108; the zoom itself came in 0.5, D139) The "gestore" role for the PO's father: analytics, advertising, revenue (D183). | A request made offline or logged out ends up in the right account |
| 0.7 | Area artista & messaggi | Artist area (CMS), inbox, replies to users and guests; gift-wrap when a sale or a commission agreement is confirmed (D147) A sent commission shows its acceptance on the visitor's saved painting, with the gift-wrap, once accepted and paid (D168). Ilaria does every recurring operation here, with nothing outside the site, including the "Dimmi il tuo quadro" settings and her techniques review (D177); her changes reach the domain through an automated content lane (D181, ADR-013 at the 0.7 kick-off). | The artist publishes a painting and answers a guest and a user from the site alone |
| 0.8 | Coinvolgimento | Painting-10 reward, liked-painting alerts, newsletter; the site's own visit counts, without cookies, with the visitor's source, and a view for the "gestore" (D184); the pre-0.9 code fixes (D180) | A reward code cannot be claimed twice by the same account |
| 0.9 | Produzione | Integrates the assets produced during 0.6–0.8 (hall, Corridoio, Parete bianca, studio, the three demo rooms for Q6, D167; sound) and audits accessibility, performance and SEO; legal page. The PO approves the "Dimmi il tuo quadro" copy (D121); the real sizes come with the library (D122, D182, D186) (D180). | No placeholder remains; PO and artist sign off every page |
| 1.0 | Lancio | Full site on the domain | The domain serves 1.0 and the first real request reaches the artist |
| 1.1 | Checkout | Stripe payment link after Ilaria confirms shipping and total; 10% code applied automatically; the "gestore"'s dashboard: revenue, costs, result (D185, D187) | — |
| 1.2 | Home | See the living plan (D187) | — |
| 1.3 | Lingue | Italian and English; EU customers can buy (D187) | — |
| 1.4 | Collezionisti e novità | Richer newsletter, "Novità" from Facebook and Instagram, order tracking, guestbook, new rewards; no Shopify (D187) | — |
| 2.0 | Piattaforma | Stable, documented platform; backlog: miniatures and other works, advertising trials with budget management, a simple app for Ilaria if needed (D178, D187) | — |

Pre-0.9 fixes: the code fixes (D60/D69, D66, D70, "Vedi" follow-ups) move into 0.8; D50 comes with the final Corridoio asset; D9 with the library (D180, D182).

## Timeline (D180, PO 2026-10-29)

Three tracks run in parallel. The binding limit is the PO's time for prompting.

| Release | Build (Claude Code) | Dates | Assets (PO, Firefly, Suno) | Content (Ilaria, PO, father) |
|---|---|---|---|---|
| 0.5.6 | I miei quadri, rivisto | 2 – 13 Nov 2026 | — | Ilaria photographs her collection |
| 0.6 | Account | 16 Nov – 4 Dec | definitive hall | library sheet in progress |
| 0.7 | Area artista & messaggi | 7 – 24 Dec | final Corridoio (D50), final Parete bianca (D45, D93) | library sheet in progress |
| 0.8 | Coinvolgimento | 28 Dec – 8 Jan 2027 | studio (D160), three demo rooms (D167), sound | library sheet and photos ready by 8 Jan (D186); copy proofreading |
| 0.9 | Produzione | 11 – 22 Jan | fixes only | library import checked; PO approves copy; Ilaria signs off |
| 1.0 | Lancio | 25 – 29 Jan | — | first real request |

If 0.7 runs late, the gift-wrap (D147, D168) moves to 0.8 first; launch holds.

## Stack (see `docs/decisions/`)
Astro (static) · GSAP + CSS + short video clips · Cloudflare Workers with static assets · Supabase free (dev + prod projects) · Resend free · Decap CMS (0.7) · GitHub Actions for image processing, keep-alive and backups.

## Model routing for Claude Code
- Default: Sonnet 5.5 · medium (D67).
- Sonnet 5.5 · high: auth, database policies, security and rendering geometry.
- Opus: only after a Sonnet run fails.
- The PM reads the code first and pins files, functions and approach in the prompt.
- Checks: CI tests plus one screenshot per orientation on the review page; videos, frame strips and repeated-load runs only when a task changes animation timing; no re-running every earlier check. Small fixes wait for the pre-0.9 fixes session.
- Every prompt starts with `model · effort · where`; where = VS Code unless the PO says phone.
