-- Optional P1 D1 schema for strict non-PII anonymous completion telemetry.
-- No IP, no user ID, no cookie, no nickname, no family password stored.
CREATE TABLE IF NOT EXISTS module_completions (
  event_id TEXT PRIMARY KEY,
  module_id TEXT NOT NULL,
  score INTEGER NOT NULL,
  max_score INTEGER NOT NULL,
  ts_day TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_module_day ON module_completions (ts_day, module_id);
