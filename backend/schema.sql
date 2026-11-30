-- Schema SQLite (compativel com Cloudflare D1 e arquivo fisico .sqlite local)

CREATE TABLE IF NOT EXISTS subscriptions (
  endpoint   TEXT PRIMARY KEY,
  p256dh     TEXT NOT NULL,
  auth       TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS reminders (
  endpoint   TEXT NOT NULL REFERENCES subscriptions(endpoint) ON DELETE CASCADE,
  time_hhmm  TEXT NOT NULL, -- formato HH:MM (00:00 .. 23:59)
  tz         TEXT NOT NULL DEFAULT 'America/Sao_Paulo',
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (endpoint, time_hhmm)
);

CREATE INDEX IF NOT EXISTS idx_reminders_time ON reminders(time_hhmm, tz);
