-- Publish settings overhaul: visible folders/files (include_paths), catalogue banners,
-- retained source snapshots for web rebuilds, Pro promo codes, and catalogue stars.
ALTER TABLE sites ADD COLUMN include_paths TEXT NOT NULL DEFAULT '["*"]';
ALTER TABLE sites ADD COLUMN banner_key TEXT NOT NULL DEFAULT '';
ALTER TABLE sites ADD COLUMN banner_mime TEXT NOT NULL DEFAULT '';
ALTER TABLE sites ADD COLUMN source_key TEXT NOT NULL DEFAULT '';
ALTER TABLE sites ADD COLUMN source_bg_path TEXT NOT NULL DEFAULT '';
ALTER TABLE sites ADD COLUMN star_count INTEGER NOT NULL DEFAULT 0;

ALTER TABLE accounts ADD COLUMN pro_granted_until INTEGER NOT NULL DEFAULT 0;

CREATE TABLE promo_codes (
  code_hash TEXT PRIMARY KEY,
  code_hint TEXT NOT NULL DEFAULT '',
  duration_days INTEGER NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  created INTEGER NOT NULL,
  expires_at INTEGER NOT NULL DEFAULT 0,
  redeemed_by TEXT,
  redeemed_at INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX promo_redeemed_by ON promo_codes(redeemed_by);
CREATE INDEX promo_created ON promo_codes(created DESC);

CREATE TABLE site_stars (
  account_id TEXT NOT NULL,
  site_slug TEXT NOT NULL,
  created INTEGER NOT NULL,
  PRIMARY KEY (account_id, site_slug)
);
CREATE INDEX site_stars_slug ON site_stars(site_slug);
CREATE INDEX site_stars_account ON site_stars(account_id);

CREATE INDEX directory_top ON sites(listed, suspended, delisted, plan DESC, star_count DESC, updated DESC, slug);
