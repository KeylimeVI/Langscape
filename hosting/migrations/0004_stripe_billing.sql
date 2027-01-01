-- Store Stripe billing state per site and record processed webhook events for idempotency.
ALTER TABLE sites ADD COLUMN stripe_customer_id TEXT;
ALTER TABLE sites ADD COLUMN stripe_subscription_id TEXT;
ALTER TABLE sites ADD COLUMN billing_status TEXT NOT NULL DEFAULT '';
ALTER TABLE sites ADD COLUMN billing_interval TEXT NOT NULL DEFAULT '';
ALTER TABLE sites ADD COLUMN billing_period_end INTEGER NOT NULL DEFAULT 0;
ALTER TABLE sites ADD COLUMN billing_cancel_at_period_end INTEGER NOT NULL DEFAULT 0;
ALTER TABLE sites ADD COLUMN billing_updated INTEGER NOT NULL DEFAULT 0;

CREATE INDEX site_stripe_customer ON sites(stripe_customer_id);
CREATE UNIQUE INDEX site_stripe_subscription ON sites(stripe_subscription_id);

CREATE TABLE stripe_events (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  created INTEGER NOT NULL
);
CREATE INDEX stripe_event_age ON stripe_events(created);
