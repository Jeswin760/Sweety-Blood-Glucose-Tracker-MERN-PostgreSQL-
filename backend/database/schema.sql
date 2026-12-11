CREATE TABLE IF NOT EXISTS users (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL CHECK (length(trim(name)) > 0),
  email VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower_unique ON users (lower(email));

CREATE TABLE IF NOT EXISTS glucose_readings (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reading_date DATE NOT NULL,
  time_slot VARCHAR(30) NOT NULL CHECK (time_slot IN
    ('morning_fasting','after_breakfast','after_lunch','after_dinner')),
  glucose_value INTEGER NOT NULL CHECK (glucose_value BETWEEN 40 AND 600),
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT unique_user_date_slot UNIQUE (user_id, reading_date, time_slot)
);
CREATE INDEX IF NOT EXISTS idx_readings_user_date ON glucose_readings(user_id, reading_date DESC);

CREATE OR REPLACE FUNCTION reject_future_glucose_date()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.reading_date > CURRENT_DATE THEN
    RAISE EXCEPTION 'Future reading dates are not allowed' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_reject_future_glucose_date ON glucose_readings;
CREATE TRIGGER trg_reject_future_glucose_date
BEFORE INSERT OR UPDATE OF reading_date ON glucose_readings
FOR EACH ROW EXECUTE FUNCTION reject_future_glucose_date();
