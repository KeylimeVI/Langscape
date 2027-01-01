-- Server-persisted publish settings, web dashboard sessions, and Obsidian <-> Web handoff codes.
ALTER TABLE sites ADD COLUMN homepage TEXT NOT NULL DEFAULT '';
ALTER TABLE sites ADD COLUMN show_properties INTEGER NOT NULL DEFAULT 1;
ALTER TABLE sites ADD COLUMN exclude TEXT NOT NULL DEFAULT '[]';
ALTER TABLE sites ADD COLUMN vault_manifest TEXT NOT NULL DEFAULT '{}';
ALTER TABLE sites ADD COLUMN settings_updated INTEGER NOT NULL DEFAULT 0;

ALTER TABLE oauth_states ADD COLUMN flow TEXT NOT NULL DEFAULT 'obsidian';

CREATE TABLE web_sessions (
  token_hash TEXT PRIMARY KEY,
  account_id TEXT,
  site_slug TEXT,
  created INTEGER NOT NULL,
  last_used INTEGER NOT NULL,
  expires INTEGER NOT NULL
);
CREATE INDEX web_session_account ON web_sessions(account_id);
CREATE INDEX web_session_site ON web_sessions(site_slug);
CREATE INDEX web_session_expires ON web_sessions(expires);

CREATE TABLE web_handoffs (
  code_hash TEXT PRIMARY KEY,
  direction TEXT NOT NULL,
  account_id TEXT,
  site_slug TEXT,
  created INTEGER NOT NULL,
  expires INTEGER NOT NULL
);
CREATE INDEX web_handoff_expires ON web_handoffs(expires);
