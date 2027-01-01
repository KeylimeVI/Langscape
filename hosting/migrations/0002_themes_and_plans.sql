-- Add subscription plan tier ('free' | 'paid') and persisted paid-tier theme settings.
ALTER TABLE sites ADD COLUMN plan TEXT NOT NULL DEFAULT 'free';
ALTER TABLE sites ADD COLUMN theme TEXT NOT NULL DEFAULT '{}';
