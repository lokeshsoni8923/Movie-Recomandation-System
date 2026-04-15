-- Run this file to initialize the database schema
-- psql -U postgres -d cineai -f schema.sql

CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  email         VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  username      VARCHAR(100) NOT NULL,
  preferred_genres TEXT[] DEFAULT '{}',
  is_admin      BOOLEAN DEFAULT FALSE,
  created_at    TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS movies (
  id            SERIAL PRIMARY KEY,
  title         VARCHAR(255) NOT NULL,
  description   TEXT,
  genres        TEXT[] DEFAULT '{}',
  cast          TEXT[] DEFAULT '{}',
  director      VARCHAR(255),
  poster_url    VARCHAR(500),
  backdrop_url  VARCHAR(500),
  release_year  SMALLINT,
  rating        NUMERIC(3,1),
  category      VARCHAR(100),
  created_at    TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS viewing_history (
  id                  SERIAL PRIMARY KEY,
  user_id             INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  movie_id            INT NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
  watch_duration_pct  FLOAT DEFAULT 0 CHECK (watch_duration_pct BETWEEN 0 AND 1),
  watched_at          TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ratings (
  id         SERIAL PRIMARY KEY,
  user_id    INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  movie_id   INT NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
  rating     SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  rated_at   TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, movie_id)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_history_user_id  ON viewing_history(user_id);
CREATE INDEX IF NOT EXISTS idx_history_movie_id ON viewing_history(movie_id);
CREATE INDEX IF NOT EXISTS idx_ratings_user_id  ON ratings(user_id);
CREATE INDEX IF NOT EXISTS idx_movies_category  ON movies(category);
