-- Adds Auralis Flow metadata and upload ownership to an existing songs table.
ALTER TABLE songs
  ADD COLUMN IF NOT EXISTS mood VARCHAR(20),
  ADD COLUMN IF NOT EXISTS energy INTEGER,
  ADD COLUMN IF NOT EXISTS user_id INTEGER;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'songs_mood_check') THEN
    ALTER TABLE songs ADD CONSTRAINT songs_mood_check
      CHECK (mood IS NULL OR mood IN ('focus', 'float', 'pulse', 'unwind'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'songs_energy_check') THEN
    ALTER TABLE songs ADD CONSTRAINT songs_energy_check
      CHECK (energy IS NULL OR (energy >= 0 AND energy <= 100));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'songs_user_id_fkey') THEN
    ALTER TABLE songs ADD CONSTRAINT songs_user_id_fkey
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS songs_user_id_idx ON songs(user_id);
