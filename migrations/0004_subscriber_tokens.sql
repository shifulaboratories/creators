-- Double opt-in for the weekly email (worker/index.ts). Applied to D1 database creators-rate-check.
-- token: random, in the confirm and unsubscribe links. confirm_sent: 1 once the confirmation email went out.
ALTER TABLE subscribers ADD COLUMN token TEXT;
ALTER TABLE subscribers ADD COLUMN confirm_sent INTEGER NOT NULL DEFAULT 0;
CREATE UNIQUE INDEX IF NOT EXISTS subscribers_token ON subscribers (token);
