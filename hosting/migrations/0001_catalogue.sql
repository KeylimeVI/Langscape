-- Only opaque invite digests are stored. A site owns one live and one temporary snapshot.
CREATE TABLE sites (
  slug TEXT PRIMARY KEY,
  token_hash TEXT NOT NULL UNIQUE,
  revision INTEGER NOT NULL DEFAULT 0,
  suspended INTEGER NOT NULL DEFAULT 0,
  delisted INTEGER NOT NULL DEFAULT 0,
  live TEXT,
  preview TEXT,
  preview_until INTEGER NOT NULL DEFAULT 0,
  title TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  tags TEXT NOT NULL DEFAULT '[]',
  folders TEXT NOT NULL DEFAULT '[]',
  folder_links TEXT NOT NULL DEFAULT '{}',
  listed INTEGER NOT NULL DEFAULT 0,
  updated INTEGER NOT NULL DEFAULT 0,
  quota_hour INTEGER NOT NULL DEFAULT 0,
  builds INTEGER NOT NULL DEFAULT 0
);
CREATE UNIQUE INDEX site_live ON sites(live);
CREATE UNIQUE INDEX site_preview ON sites(preview);
CREATE INDEX directory ON sites(listed, suspended, delisted, updated DESC, slug);

-- files maps a generated asset path to [offset,length] in one immutable R2 object.
CREATE TABLE snapshots (
  id TEXT PRIMARY KEY,
  created INTEGER NOT NULL,
  files TEXT NOT NULL
);
CREATE INDEX snapshot_age ON snapshots(created);
