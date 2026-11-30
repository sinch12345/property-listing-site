CREATE TABLE users (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email TEXT NOT NULL UNIQUE CHECK (char_length(email) BETWEEN 3 AND 254),
  name TEXT NOT NULL CHECK (char_length(name) BETWEEN 1 AND 100),
  password_hash TEXT,
  google_id TEXT UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (password_hash IS NOT NULL OR google_id IS NOT NULL)
);

CREATE TABLE favorites (
  user_id BIGINT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  property_id BIGINT NOT NULL REFERENCES properties (id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, property_id)
);

ALTER TABLE enquiries ADD COLUMN user_id BIGINT REFERENCES users (id) ON DELETE SET NULL;
ALTER TABLE properties ADD COLUMN user_id BIGINT REFERENCES users (id) ON DELETE SET NULL;

CREATE INDEX idx_enquiries_user ON enquiries (user_id);
CREATE INDEX idx_properties_user ON properties (user_id);