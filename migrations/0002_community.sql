-- Community features (worker/index.ts, src/lib/community.ts). Applied to D1 database creators-rate-check.
-- Reviews and brand reports: no names, handles, emails or IPs, and only the month.
-- Everything starts as 'pending' and shows only after a person approves it at /moderate/.

CREATE TABLE IF NOT EXISTS reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  company TEXT NOT NULL,           -- as the creator typed it
  company_key TEXT NOT NULL,       -- grouping key; a moderator can fix it when approving
  kind TEXT NOT NULL,
  tier TEXT NOT NULL,
  since INTEGER NOT NULL,          -- year they started working together
  s_pay INTEGER NOT NULL,
  s_clear INTEGER NOT NULL,
  s_deals INTEGER NOT NULL,
  s_contract INTEGER NOT NULL,
  s_talk INTEGER NOT NULL,
  recommend INTEGER NOT NULL,
  commission INTEGER,              -- percent, optional
  good TEXT NOT NULL DEFAULT '',
  bad TEXT NOT NULL DEFAULT '',
  reply TEXT,                      -- the company's response, if it sends one
  month TEXT NOT NULL,             -- YYYY-MM only
  status TEXT NOT NULL DEFAULT 'pending'  -- 'pending', 'ok', 'rejected'
);
CREATE INDEX IF NOT EXISTS reviews_company ON reviews (status, company_key);

CREATE TABLE IF NOT EXISTS brand_reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  brand TEXT NOT NULL,
  brand_key TEXT NOT NULL,
  category TEXT NOT NULL,
  platform TEXT NOT NULL,
  tier TEXT NOT NULL,
  pay TEXT NOT NULL,               -- cash, cash_product, commission, product
  via TEXT NOT NULL,               -- direct, agency, platform
  paid_on_time INTEGER,            -- 1, 0 or NULL (not paid yet / skipped)
  day TEXT NOT NULL,               -- YYYY-MM-DD, needed for the 90-day window; never shown
  status TEXT NOT NULL DEFAULT 'pending'
);
CREATE INDEX IF NOT EXISTS brand_reports_recent ON brand_reports (status, day);

CREATE TABLE IF NOT EXISTS office_hours (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  handle TEXT,
  stage TEXT NOT NULL,
  topic TEXT NOT NULL,
  question TEXT NOT NULL,
  month TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new'  -- 'new', 'invited', 'done'. Rows are deleted 90 days after 'done'.
);

CREATE TABLE IF NOT EXISTS subscribers (
  email TEXT PRIMARY KEY,
  month TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'unconfirmed'  -- 'unconfirmed' until the confirmation email exists and is clicked
);
