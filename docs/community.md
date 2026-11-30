# Community features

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

1. **Database:** `npx wrangler d1 execute creators-rate-check --remote --file migrations/0002_community.sql` (already applied once; safe to re-run).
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

Nothing sends from this site. Signups wait in `subscribers` as `unconfirmed`. When William picks a sender (Listmonk + SES per docs/newsletter.md, or a hosted service), export them from D1, send one confirmation email, and delete everyone who doesn't confirm. The issue design is `emails/weekly.html` (Listmonk template tags: `{{ TemplateBody }}`, `{{ UnsubscribeURL }}`).
