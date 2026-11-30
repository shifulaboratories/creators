-- Optional survey answers on Rate Check, for the yearly Creator Rate Report.
-- All nullable: older rows and people who skip the fold leave them empty.
ALTER TABLE rates ADD COLUMN first_offer_usd INTEGER;
ALTER TABLE rates ADD COLUMN usage_term TEXT;   -- none | 30 | 90 | 365 | forever
ALTER TABLE rates ADD COLUMN excl_term TEXT;    -- none | 30 | 90 | longer
ALTER TABLE rates ADD COLUMN paid_within TEXT;  -- 30 | 60 | 90 | later | unpaid
ALTER TABLE rates ADD COLUMN rep TEXT;          -- none | manager | agency
ALTER TABLE rates ADD COLUMN rep_pct INTEGER;   -- 0-50, only when rep is manager or agency
