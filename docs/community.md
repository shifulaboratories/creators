# Community features

> **Removed 2026-12-06.** William: no forms, submissions or AI answers on the public site for now. The pages, API routes and libraries below were deleted; restore them from git history (before PR "Static, read-only site") if they come back. The D1 data was left in place.


Pages that take input from creators, and how the team runs them. Storage is the
same D1 database as Rate Check (`creators-rate-check`); schema in `migrations/`.
API: `worker/index.ts`. Validation shared by page and API: `src/lib/community.ts`.

| Page | What it stores | Shows publicly |
| --- | --- | --- |
| `/rate-check/` → Check an offer | nothing (runs in the browser) | – |
| `/contract-check/` | nothing (runs in the browser) | – |
| `/agency-reviews/` | anonymous review, month | after approval, and only once a company has 3 approved |
| `/brands-paying/` | anonymous report, date | after approval, last 90 days, month only |
| `/office-hours/` | name, email, question | never |
| `/weekly/` + every signup card | email, month, `unconfirmed` | never |

## Setup (William)

1. **Database:** `migrations/0003_community.sql` and `0004_subscriber_tokens.sql` are already applied to the live database.
2. **Admin token:** Workers → creators → Settings → Variables and Secrets → add secret `ADMIN_TOKEN`, a random string of 32+ characters (e.g. `openssl rand -hex 24`). Without it, `/moderate/` refuses everyone.
3. **Turnstile (recommended):** create a widget for `creators.select`, set `TURNSTILE_SITE_KEY` (variable) and `TURNSTILE_SECRET` (secret). Without it forms still work; everything is moderated anyway, and rates stay pending.

## Moderating

Open `creators.select/moderate/`, paste the token (kept for the browser tab only).

- **Reviews:** approve only first-hand experience. Remove personal names of staff, private-life details, and accusations of crimes or fraud stated as fact; reject rather than edit if the core of it is one of those. Fix the company name to merge spellings ("Night Media" → "Night"). If a company emails support@ with a response, paste it as the reply and approve again.
- **Brand reports:** reject obvious jokes or a person's name instead of a brand. Merge spellings.
- **Office hours:** reply from support@ (or William's address), then **Mark invited**, then **Done** after the call. Done requests are deleted after 90 days automatically.
- **Pending rates:** only appear when Turnstile isn't set. Count the plausible ones.

## Going public

- `/agency-reviews/` is `noindex` (astro.config.mjs and the page head) until about 10 companies show. Then remove both and link it from the nav.
- `/rate-check/` stays `noindex` until the rate survey is seeded; Check an offer works today without data.

## The weekly email

Signups land in `subscribers` as `unconfirmed`, each with a random token. **Nothing is emailed until both of these are set on the creators Worker:**

- `RESEND_API_KEY` (secret) from a [Resend](https://resend.com) account with `creators.select` verified as a sending domain (Resend gives the DNS records; add them in Cloudflare DNS).
- `EMAIL_SENDING` (variable) = `on`. Optional `EMAIL_FROM`, default `The Select Weekly <weekly@creators.select>`.

Before switching it on, update `about/privacy.md` (name Resend as the sender) in the same PR. Once on:

1. New signups get a confirmation email straight away (one tap to confirm, link to `/api/confirm`).
2. Earlier signups: at `/moderate/` tap **Send confirmation emails** (40 at a time). Delete anyone still unconfirmed 30 days later.
3. Every email carries `List-Unsubscribe` (one-click). `/api/unsubscribe` deletes the address.
4. Issues: **Download confirmed (CSV)** at `/moderate/` and import into Resend Broadcasts (or Listmonk, docs/newsletter.md). Design: `emails/weekly.html`. William approves each issue before it sends.

To switch everything off again, set `EMAIL_SENDING` to anything but `on`.

Migrations: `0003_community.sql` (tables), `0004_subscriber_tokens.sql` (tokens for confirm/unsubscribe).
