-- Öğretmen Asistanı — Tamamen Yerel SQLite Şeması (Supabase bağımlılığı yok)
-- Konum: %APPDATA%\OgretmenAsistani\ogretmen-asistani.db

PRAGMA foreign_keys = ON;
PRAGMA journal_mode = WAL;

CREATE TABLE IF NOT EXISTS meta (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

-- Hesap/uygulama tercihleri ve sınav hazırlık kayıtları
CREATE TABLE IF NOT EXISTS account_preferences (
  key TEXT PRIMARY KEY,
  payload TEXT NOT NULL,
  revision INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- Sınav Merkezi ana kayıt deposu (tek yerel profil)
CREATE TABLE IF NOT EXISTS exam_account_store (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  payload TEXT NOT NULL,
  revision INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- Öğrenci listesi (5-8. sınıfların tamamını destekler)
CREATE TABLE IF NOT EXISTS students (
  id TEXT PRIMARY KEY,
  class_id TEXT NOT NULL,
  student_no TEXT NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  bep INTEGER NOT NULL DEFAULT 0,
  inclusion INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE (class_id, student_no)
);
CREATE INDEX IF NOT EXISTS idx_students_class_id ON students (class_id);

-- Sınıf kitaplıkları
CREATE TABLE IF NOT EXISTS class_books (
  id TEXT PRIMARY KEY,
  class_id TEXT NOT NULL,
  title TEXT NOT NULL,
  author TEXT,
  page_count INTEGER,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE INDEX IF NOT EXISTS idx_class_books_class_id ON class_books (class_id);

-- Öğrenci okuma kayıtları
CREATE TABLE IF NOT EXISTS student_books (
  id TEXT PRIMARY KEY,
  class_id TEXT NOT NULL,
  student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  author TEXT,
  page_count INTEGER,
  status TEXT NOT NULL DEFAULT 'reading',
  started_at TEXT,
  finished_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE INDEX IF NOT EXISTS idx_student_books_class_student ON student_books (class_id, student_id);

-- Evrak Merkezi öğretmen/kişi listesi
CREATE TABLE IF NOT EXISTS document_teachers (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  branch TEXT,
  role TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- Toplantı / gündem şablonları
CREATE TABLE IF NOT EXISTS meeting_templates (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT,
  payload TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- Uygulamaya eklenen yerel dosyalar (tek kopya %APPDATA%\OgretmenAsistani\dosyalar\)
CREATE TABLE IF NOT EXISTS account_files (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  relative_path TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL DEFAULT 'document',
  mime TEXT NOT NULL,
  size INTEGER NOT NULL,
  sha256 TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE INDEX IF NOT EXISTS idx_account_files_category ON account_files (category, created_at DESC);

-- Yerel sınav yedek geçmişi
CREATE TABLE IF NOT EXISTS exam_backups (
  id TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  payload TEXT NOT NULL,
  sha256 TEXT NOT NULL,
  bytes INTEGER NOT NULL,
  question_count INTEGER NOT NULL DEFAULT 0,
  passage_count INTEGER NOT NULL DEFAULT 0,
  exam_count INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE INDEX IF NOT EXISTS idx_exam_backups_created ON exam_backups (created_at DESC);
