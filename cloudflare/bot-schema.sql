-- The bot's own database: D1 "kaaatest-bot", bound to the Pages project as BOT_DB.
CREATE TABLE IF NOT EXISTS teachers (
  chat_id     INTEGER PRIMARY KEY, -- the private chat with the bot
  uid         TEXT,                -- the account on the site, once it is known
  last_seen   INTEGER NOT NULL,    -- last visit to the site, ms
  reminders   INTEGER NOT NULL DEFAULT 0 CHECK (reminders BETWEEN 0 AND 2), -- sent since then
  reminded_at INTEGER NOT NULL DEFAULT 0,
  muted       INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS teachers_uid ON teachers (uid);
CREATE INDEX IF NOT EXISTS teachers_due ON teachers (muted, reminders, last_seen);
