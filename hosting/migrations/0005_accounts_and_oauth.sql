-- Multi-vault user accounts backed by Google and Discord OAuth, with account-level Stripe billing.
CREATE TABLE accounts (
  id TEXT PRIMARY KEY,
  email TEXT,
  email_verified INTEGER NOT NULL DEFAULT 0,
  display_name TEXT NOT NULL DEFAULT '',
  plan TEXT NOT NULL DEFAULT 'free',
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  billing_status TEXT NOT NULL DEFAULT '',
  billing_interval TEXT NOT NULL DEFAULT '',
  billing_period_end INTEGER NOT NULL DEFAULT 0,
  billing_cancel_at_period_end INTEGER NOT NULL DEFAULT 0,
  billing_updated INTEGER NOT NULL DEFAULT 0,
  created INTEGER NOT NULL,
  updated INTEGER NOT NULL
);
CREATE INDEX account_email ON accounts(email);
CREATE INDEX account_stripe_customer ON accounts(stripe_customer_id);
CREATE UNIQUE INDEX account_stripe_subscription ON accounts(stripe_subscription_id);

CREATE TABLE account_identities (
  provider TEXT NOT NULL,
  provider_user_id TEXT NOT NULL,
  account_id TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  email_verified INTEGER NOT NULL DEFAULT 0,
  display_name TEXT NOT NULL DEFAULT '',
  created INTEGER NOT NULL,
  PRIMARY KEY (provider, provider_user_id)
);
CREATE INDEX identity_account ON account_identities(account_id);

CREATE TABLE account_sessions (
  token_hash TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  created INTEGER NOT NULL,
  last_used INTEGER NOT NULL,
  expires INTEGER NOT NULL
);
CREATE INDEX session_account ON account_sessions(account_id);
CREATE INDEX session_expires ON account_sessions(expires);

CREATE TABLE oauth_states (
  state TEXT PRIMARY KEY,
  provider TEXT NOT NULL,
  code_verifier TEXT NOT NULL,
  account_id TEXT,
  created INTEGER NOT NULL,
  expires INTEGER NOT NULL
);
CREATE INDEX oauth_state_expires ON oauth_states(expires);

CREATE TABLE auth_codes (
  code_hash TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  created INTEGER NOT NULL,
  expires INTEGER NOT NULL
);
CREATE INDEX auth_code_expires ON auth_codes(expires);

ALTER TABLE sites ADD COLUMN account_id TEXT;
CREATE INDEX site_account ON sites(account_id);
