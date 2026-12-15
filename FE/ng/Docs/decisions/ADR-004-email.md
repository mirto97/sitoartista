# ADR-004 · Transactional email: Resend free tier

- **Status:** Implemented in 0.5-T7 (accepted 2026-10-08, decision log D16; moved to the demo release by D29; shape set by D154 and D155).
- **Decision:** Resend free: 3,000 emails/month, 100/day, up to 3 custom domains (checked 2026-10-09), sending pauses (no charge) when the cap is hit.
- **Use:** notifications to the artist for contact, purchase and commission requests (from the demo release), replies to guests (0.7), liked-painting alerts (0.8).
- **Consequences:** newsletter volume is reviewed in the 0.8 workshop; a marketing send to a large list may need a separate free newsletter tool or batching under the daily cap. Send from a subdomain of ilariamassera.com, as Resend recommends. Its DNS records are added in Cloudflare after the nameserver move. Every request is stored in Supabase first; email is only the notification.
- **Source:** resend.com/docs/knowledge-base/resend-email-quota, resend.com/pricing, resend.com/docs/add-a-domain.

## Implementation (0.5-T7)
- **Sender and domain.** `Casa di Ilaria <avvisi@posta.ilariamassera.com>`, sending domain `posta.ilariamassera.com` in Resend's EU region (Ireland). The DKIM TXT record (`resend._domainkey.posta`) was added by hand on 2026-10-22, because Cloudflare's auto-configure created only the two sending CNAMEs. Email Routing and Resend own the `posta` and root mail records: do not delete them.
- **Secrets.** `RESEND_API_KEY` (sending access to that domain only) and `EMAIL_ARTISTA` (`info@ilariamassera.com`) live in Cloudflare, set on Previews Base and on the `dev` Preview. Production has neither.
- **Preview only until 1.0.** `main` is coming-soon, so `/api/*` is 404 there and nothing sends from production. Production gets its key at 1.0.
- **When it sends.** Only on the real success path of `/api/contact`, `/api/richiesta` and `/api/commissione`, after the row is stored. Never on a honeypot or too-fast submission, a validation error, a rate limit, a 409, a failed insert or a coming-soon 404.
- **`waitUntil` and the failure rule.** The handler schedules the email with `ctx.waitUntil` and returns the same response as before. A missing secret logs `email non configurata`; a Resend error, a timeout (10 s) or a throw logs `email non inviata (<status>)` or `email non inviata (errore)`. The request still succeeds. Logs never carry a name, an email, a message, a photo path, a signed URL or a key.
- **Plain text, Italian.** One `Label: value` line per field; strings from `docs/copy-it.md` (`email.*`, plus the `dimmi.*` labels the commission summary prints), baked into the Worker at build time by `scripts/generate-worker-testi.mjs`. `To` is `EMAIL_ARTISTA` only; `Reply-To` is the visitor's validated email.
- **The photo.** The commission email links the reference photo through a signed Storage URL valid 30 days (`/storage/v1/object/sign/foto-commissioni/<path>`, `expiresIn` 2,592,000 s). No attachment, to stay within the Worker's CPU limit. If signing fails the email is sent without the link and says so.
- **Caps.** Resend free allows 100 emails a day and 3,000 a month; the endpoints' hourly caps (50 an hour for contact and purchase requests, 20 for commissions) are separate and can let through more than 100 in a day. A Resend cap hit pauses email only: requests are still stored.
- **Hand-over.** Only the Cloudflare Email Routing destination of `info@ilariamassera.com` changes, to Ilaria's inbox; `EMAIL_ARTISTA` stays as is (D155).
