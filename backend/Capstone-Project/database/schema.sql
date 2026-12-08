-- Smart-Perf Production PostgreSQL Schema (compatible with Supabase, Neon, Render, Railway)
-- Run manually in Supabase/Neon SQL Editor if desired, or let FastAPI auto-create on startup via app/db.py.

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_salt TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    age INTEGER NOT NULL DEFAULT 20,
    major TEXT NOT NULL DEFAULT 'STEM',
    current_year TEXT NOT NULL DEFAULT '2nd Year',
    joined_date TEXT NOT NULL,
    tagline TEXT NOT NULL DEFAULT 'Optimizing academic trajectory & model accuracy',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);

CREATE TABLE IF NOT EXISTS predictions (
    id TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    student_name TEXT NOT NULL DEFAULT 'Student',
    inputs_json JSONB NOT NULL,
    predicted_score DOUBLE PRECISION NOT NULL,
    predicted_grade TEXT NOT NULL,
    grade_probabilities_json JSONB NOT NULL DEFAULT '{}'::jsonb,
    performance_level TEXT NOT NULL,
    advice TEXT NOT NULL DEFAULT '',
    source TEXT NOT NULL DEFAULT 'fastapi',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_predictions_user_created ON predictions(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS courses (
    id TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    code TEXT NOT NULL DEFAULT 'COURSE',
    credits INTEGER NOT NULL DEFAULT 3,
    exam_date TEXT NOT NULL DEFAULT '',
    symbol TEXT NOT NULL DEFAULT '📚',
    inputs_json JSONB NOT NULL DEFAULT '{}'::jsonb,
    predicted_score DOUBLE PRECISION,
    predicted_grade TEXT,
    performance_level TEXT,
    advice TEXT NOT NULL DEFAULT '',
    source TEXT NOT NULL DEFAULT 'fastapi',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_courses_user_updated ON courses(user_id, updated_at DESC);

CREATE TABLE IF NOT EXISTS profile_bento (
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    prefs_json JSONB NOT NULL DEFAULT '{}'::jsonb,
    pinned INTEGER NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Lock down Supabase PostgREST Data API access while keeping direct postgres role access
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE predictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE profile_bento ENABLE ROW LEVEL SECURITY;
