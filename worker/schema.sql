-- AI requests per day: one row per teacher (Firebase uid) and one, '*', for the whole site.
CREATE TABLE IF NOT EXISTS usage (
  day TEXT NOT NULL,
  who TEXT NOT NULL,
  count INTEGER NOT NULL,
  PRIMARY KEY (day, who)
) WITHOUT ROWID;

-- Explanations already made, so the same question is not paid for twice.
CREATE TABLE IF NOT EXISTS explanations (
  key TEXT PRIMARY KEY,
  body TEXT NOT NULL,
  created TEXT NOT NULL
) WITHOUT ROWID;
