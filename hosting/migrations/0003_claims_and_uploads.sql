-- Track unauthenticated site claims for IP rate-limiting and in-flight R2 multipart uploads.
CREATE TABLE claims (
  ip_hash TEXT NOT NULL,
  created INTEGER NOT NULL
);
CREATE INDEX claim_ip_time ON claims(ip_hash, created);

CREATE TABLE uploads (
  id TEXT PRIMARY KEY,
  r2_upload_id TEXT NOT NULL,
  slug TEXT NOT NULL,
  size INTEGER NOT NULL,
  created INTEGER NOT NULL
);
CREATE INDEX upload_age ON uploads(created);
