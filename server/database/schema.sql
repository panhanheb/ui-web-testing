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
