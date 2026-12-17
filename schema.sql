-- Cloudflare D1 (SQLite) schema for raghavgupta.tech

CREATE TABLE IF NOT EXISTS projects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  tagline TEXT NOT NULL,
  why_built TEXT NOT NULL,
  what_it_does TEXT NOT NULL,
  how_built TEXT NOT NULL,
  decisions TEXT NOT NULL,
  dependencies_json TEXT NOT NULL DEFAULT '[]',
  github_url TEXT NOT NULL,
  demo_video_url TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_published INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS experience (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  role TEXT NOT NULL,
  organization TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('work', 'responsibility')),
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  highlights_json TEXT NOT NULL DEFAULT '[]',
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS profile (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

