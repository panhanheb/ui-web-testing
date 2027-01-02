-- The tables behind /admin. Safe to run again:
-- npx wrangler d1 execute nheb-panha-site --remote --file server/database/schema.sql

-- Every save adds a row. The newest one is on the site, the older ones are the history.
CREATE TABLE IF NOT EXISTS versions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  content TEXT NOT NULL,
  saved_at TEXT NOT NULL
);
-- Tries to log in during the last 15 minutes, to slow down guessing.
CREATE TABLE IF NOT EXISTS login_attempts (
  ip TEXT NOT NULL,
  at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS login_attempts_ip ON login_attempts (ip, at);
-- What visitors sent: skills, packages, packages or GitHub profiles to verify, and people who want to join the team. Only approved ones are on the site.
CREATE TABLE IF NOT EXISTS requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL CHECK (kind IN ('skill', 'package', 'verify-package', 'profile', 'join')),
  name TEXT NOT NULL,
  summary TEXT NOT NULL,
  repository TEXT NOT NULL COLLATE NOCASE,
  folder TEXT NOT NULL,
  source TEXT NOT NULL,
  sender TEXT NOT NULL,
  note TEXT NOT NULL,
  proof TEXT NOT NULL,
  confirmed INTEGER NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('waiting', 'approved', 'rejected')),
  sent_at TEXT NOT NULL,
  UNIQUE (kind, repository, folder)
);
CREATE INDEX IF NOT EXISTS requests_status ON requests (status, id);
