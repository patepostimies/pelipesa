CREATE TABLE IF NOT EXISTS scores (
  game_id TEXT NOT NULL,
  day TEXT NOT NULL,
  nickname_key TEXT NOT NULL,
  nickname TEXT NOT NULL,
  score INTEGER NOT NULL CHECK(score >= 0),
  updated_at TEXT NOT NULL,
  PRIMARY KEY (game_id, day, nickname_key)
);
CREATE INDEX IF NOT EXISTS scores_daily_rank ON scores(game_id, day, score DESC);
CREATE INDEX IF NOT EXISTS scores_alltime_rank ON scores(game_id, score DESC);
