PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS christmas_trees (
  slug TEXT PRIMARY KEY CHECK (slug = 'main'),
  name TEXT NOT NULL,
  owner_hash TEXT NOT NULL,
  accepting INTEGER NOT NULL DEFAULT 1,
  reveal_at TEXT NOT NULL,
  accept_until TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS christmas_wishes (
  id TEXT PRIMARY KEY,
  tree_slug TEXT NOT NULL REFERENCES christmas_trees(slug) ON DELETE CASCADE,
  ornament TEXT NOT NULL,
  sender_name TEXT NOT NULL DEFAULT '',
  anonymous INTEGER NOT NULL DEFAULT 0,
  is_public INTEGER NOT NULL DEFAULT 0,
  message TEXT NOT NULL,
  receipt_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS christmas_wishes_tree_created
  ON christmas_wishes(tree_slug, created_at);

CREATE TABLE IF NOT EXISTS christmas_rate_limits (
  fingerprint TEXT NOT NULL,
  action TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS christmas_rate_limits_lookup
  ON christmas_rate_limits(fingerprint, action, created_at);
