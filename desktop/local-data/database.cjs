'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
// Node.js 24 dahili SQLite modülünü Turbopack/bundler engeline takılmadan yükle
const { DatabaseSync } =
  (typeof process.getBuiltinModule === 'function' && process.getBuiltinModule('node:sqlite')) ||
  eval('require')('node:sqlite');

const SCHEMA_VERSION = '1';
const VALID_CATEGORIES = new Set(['exam', 'plan', 'reading', 'document']);

function nowIso() {
  return new Date().toISOString();
}

function sha256(input) {
  return crypto.createHash('sha256').update(input).digest('hex');
}

function normalizeTitle(title) {
  return String(title || '').trim().replace(/\s+/g, ' ').toLocaleLowerCase('tr-TR');
}

function defaultDataRoot() {
  const base = process.env.APPDATA || process.env.LOCALAPPDATA || path.join(require('node:os').homedir(), '.local', 'share');
  return path.join(base, 'OgretmenAsistani');
}

const SCHEMA_SQL = `
PRAGMA foreign_keys = ON;
PRAGMA journal_mode = WAL;

CREATE TABLE IF NOT EXISTS meta (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS account_preferences (
  key TEXT PRIMARY KEY,
  payload TEXT NOT NULL,
  revision INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS exam_account_store (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  payload TEXT NOT NULL,
  revision INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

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

CREATE TABLE IF NOT EXISTS class_books (
  id TEXT PRIMARY KEY,
  class_id TEXT NOT NULL,
  title TEXT NOT NULL,
  author TEXT,
  page_count INTEGER,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE INDEX IF NOT EXISTS idx_class_books_class_id ON class_books (class_id);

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

CREATE TABLE IF NOT EXISTS document_teachers (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  branch TEXT,
  role TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS meeting_templates (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT,
  payload TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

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
`;

function openLocalDatabase(options = {}) {
  const dataRoot = options.dataRoot ? path.resolve(options.dataRoot) : defaultDataRoot();
  const dbPath = options.dbPath ? path.resolve(options.dbPath) : path.join(dataRoot, 'ogretmen-asistani.db');
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });

  const db = new DatabaseSync(dbPath);
  db.exec(SCHEMA_SQL);

  db.prepare(`
    INSERT INTO meta (key, value) VALUES ('schema_version', ?)
    ON CONFLICT(key) DO NOTHING
  `).run(SCHEMA_VERSION);

  function withTransaction(fn) {
    db.exec('BEGIN IMMEDIATE');
    try {
      const result = fn();
      db.exec('COMMIT');
      return result;
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }

  function close() {
    db.close();
  }

  // --- Tercihler (account_preferences) ---
  function getPreference(key) {
    const row = db.prepare('SELECT key, payload, revision, updated_at FROM account_preferences WHERE key = ?').get(String(key));
    if (!row) return { key: String(key), payload: null, revision: 0, updatedAt: null };
    return { key: row.key, payload: JSON.parse(row.payload), revision: row.revision, updatedAt: row.updated_at };
  }

  function savePreference(key, payload, expectedRevision) {
    const k = String(key);
    const serialized = JSON.stringify(payload);
    if (Buffer.byteLength(serialized, 'utf8') > 200_000) {
      throw new Error('Ayar verisi 200 KB sınırını aşıyor.');
    }
    return withTransaction(() => {
      const existing = db.prepare('SELECT revision FROM account_preferences WHERE key = ?').get(k);
      const currentRev = existing ? existing.revision : 0;
      if (expectedRevision !== undefined && expectedRevision !== null && expectedRevision !== currentRev) {
        return { conflict: true, revision: currentRev };
      }
      const nextRev = currentRev + 1;
      const ts = nowIso();
      if (existing) {
        db.prepare('UPDATE account_preferences SET payload = ?, revision = ?, updated_at = ? WHERE key = ?')
          .run(serialized, nextRev, ts, k);
      } else {
        db.prepare('INSERT INTO account_preferences (key, payload, revision, updated_at) VALUES (?, ?, ?, ?)')
          .run(k, serialized, nextRev, ts);
      }
      return { conflict: false, revision: nextRev, updatedAt: ts };
    });
  }

  // --- Sınav deposu (exam_account_store) ---
  function getExamStore() {
    const row = db.prepare('SELECT payload, revision, updated_at FROM exam_account_store WHERE id = 1').get();
    if (!row) return { store: null, revision: 0, updatedAt: null };
    return { store: JSON.parse(row.payload), revision: row.revision, updatedAt: row.updated_at };
  }

  function saveExamStore(store, expectedRevision) {
    const serialized = JSON.stringify(store);
    if (Buffer.byteLength(serialized, 'utf8') > 10 * 1024 * 1024) {
      throw new Error('Sınav kaydı 10 MB sınırını aşıyor.');
    }
    return withTransaction(() => {
      const existing = db.prepare('SELECT revision FROM exam_account_store WHERE id = 1').get();
      const currentRev = existing ? existing.revision : 0;
      if (expectedRevision !== undefined && expectedRevision !== null && expectedRevision !== currentRev) {
        return { conflict: true, revision: currentRev };
      }
      const nextRev = currentRev + 1;
      const ts = nowIso();
      if (existing) {
        db.prepare('UPDATE exam_account_store SET payload = ?, revision = ?, updated_at = ? WHERE id = 1')
          .run(serialized, nextRev, ts);
      } else {
        db.prepare('INSERT INTO exam_account_store (id, payload, revision, updated_at) VALUES (1, ?, ?, ?)')
          .run(serialized, nextRev, ts);
      }
      return { conflict: false, revision: nextRev, updatedAt: ts };
    });
  }

  // --- Öğrenciler (students) ---
  function listStudents(classId) {
    if (classId) {
      return db.prepare(`
        SELECT id, class_id, student_no, first_name, last_name, bep, inclusion, created_at, updated_at
        FROM students WHERE class_id = ?
        ORDER BY CAST(student_no AS INTEGER), student_no
      `).all(String(classId)).map(mapStudent);
    }
    return db.prepare(`
      SELECT id, class_id, student_no, first_name, last_name, bep, inclusion, created_at, updated_at
      FROM students
      ORDER BY class_id, CAST(student_no AS INTEGER), student_no
    `).all().map(mapStudent);
  }

  function mapStudent(row) {
    return {
      id: row.id,
      class_id: row.class_id,
      student_no: row.student_no,
      first_name: row.first_name,
      last_name: row.last_name,
      bep: Boolean(row.bep),
      inclusion: Boolean(row.inclusion),
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
  }

  function listClassIds() {
    return db.prepare('SELECT DISTINCT class_id FROM students ORDER BY class_id').all().map((r) => r.class_id);
  }

  function countStudents(classId) {
    if (classId) {
      return db.prepare('SELECT COUNT(*) AS cnt FROM students WHERE class_id = ?').get(String(classId)).cnt;
    }
    return db.prepare('SELECT COUNT(*) AS cnt FROM students').get().cnt;
  }

  function upsertStudent(input) {
    const classId = String(input.class_id || '').trim();
    const studentNo = String(input.student_no || '').trim();
    const firstName = String(input.first_name || '').trim();
    const lastName = String(input.last_name || '').trim();
    if (!classId || !studentNo || !firstName || !lastName) {
      throw new Error('Sınıf, öğrenci no, ad ve soyad zorunludur.');
    }
    const id = input.id ? String(input.id) : crypto.randomUUID();
    const ts = nowIso();
    const bep = input.bep ? 1 : 0;
    const inclusion = input.inclusion ? 1 : 0;
    db.prepare(`
      INSERT INTO students (id, class_id, student_no, first_name, last_name, bep, inclusion, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(class_id, student_no) DO UPDATE SET
        first_name = excluded.first_name,
        last_name = excluded.last_name,
        bep = excluded.bep,
        inclusion = excluded.inclusion,
        updated_at = excluded.updated_at
    `).run(id, classId, studentNo, firstName, lastName, bep, inclusion, ts, ts);
    return mapStudent(db.prepare('SELECT * FROM students WHERE class_id = ? AND student_no = ?').get(classId, studentNo));
  }

  function deleteStudent(id) {
    const res = db.prepare('DELETE FROM students WHERE id = ?').run(String(id));
    return res.changes > 0;
  }

  /**
   * Atomik sınıf listesi eşitleme (5-8. sınıfların tamamı için çalışır).
   * Hata durumunda tüm işlem rollback edilir; yarım/kısmi kayıt bırakmaz.
   */
  function syncRoster(classId, sourceStudents, options = {}) {
    const cid = String(classId || '').trim();
    if (!cid) throw new Error('Sınıf kimliği zorunludur.');
    if (!Array.isArray(sourceStudents)) throw new Error('Öğrenci listesi dizi olmalıdır.');
    const removeMissing = Boolean(options.removeMissing);

    return withTransaction(() => {
      const existing = listStudents(cid);
      const byNo = new Map(existing.map((s) => [s.student_no.replace(/^0+(?=\d)/, ''), s]));
      const seenNos = new Set();
      let inserted = 0;
      let updated = 0;
      let removed = 0;
      const ts = nowIso();

      for (const raw of sourceStudents) {
        const no = String(raw.student_no ?? raw.no ?? '').trim();
        const firstName = String(raw.first_name ?? raw.firstName ?? '').trim();
        const lastName = String(raw.last_name ?? raw.lastName ?? '').trim();
        if (!no || !firstName || !lastName) {
          throw new Error(`Eksik öğrenci bilgisi (no: "${no}").`);
        }
        const normNo = no.replace(/^0+(?=\d)/, '');
        if (seenNos.has(normNo)) {
          throw new Error(`Yinelenen öğrenci numarası: ${no}`);
        }
        seenNos.add(normNo);

        const match = byNo.get(normNo);
        if (!match) {
          db.prepare(`
            INSERT INTO students (id, class_id, student_no, first_name, last_name, bep, inclusion, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
          `).run(crypto.randomUUID(), cid, no, firstName, lastName, raw.bep ? 1 : 0, raw.inclusion ? 1 : 0, ts, ts);
          inserted++;
        } else if (match.first_name !== firstName || match.last_name !== lastName) {
          db.prepare('UPDATE students SET first_name = ?, last_name = ?, updated_at = ? WHERE id = ?')
            .run(firstName, lastName, ts, match.id);
          updated++;
        }
      }

      if (removeMissing) {
        for (const old of existing) {
          const normNo = old.student_no.replace(/^0+(?=\d)/, '');
          if (!seenNos.has(normNo)) {
            db.prepare('DELETE FROM students WHERE id = ?').run(old.id);
            removed++;
          }
        }
      }

      return { inserted, updated, removed, total: seenNos.size };
    });
  }

  // --- Sınıf kitapları ve öğrenci okuma kayıtları ---
  function listClassBooks(classId) {
    return db.prepare('SELECT id, class_id, title, author, page_count, created_at FROM class_books WHERE class_id = ? ORDER BY title')
      .all(String(classId));
  }

  function addClassBooks(classId, books) {
    const cid = String(classId || '').trim();
    if (!cid || !Array.isArray(books)) throw new Error('Geçersiz kitap listesi.');
    return withTransaction(() => {
      const existing = new Set(listClassBooks(cid).map((b) => normalizeTitle(b.title)));
      let added = 0;
      const insert = db.prepare('INSERT INTO class_books (id, class_id, title, author, page_count, created_at) VALUES (?, ?, ?, ?, ?, ?)');
      for (const b of books) {
        const title = String(b.title || '').trim();
        if (!title) continue;
        const norm = normalizeTitle(title);
        if (existing.has(norm)) continue;
        insert.run(crypto.randomUUID(), cid, title, b.author ? String(b.author) : null, Number.isFinite(b.page_count) ? b.page_count : null, nowIso());
        existing.add(norm);
        added++;
      }
      return { added };
    });
  }

  function listStudentBooks(classId, options = {}) {
    if (options.status) {
      return db.prepare(`
        SELECT id, class_id, student_id, title, author, page_count, status, started_at, finished_at, created_at
        FROM student_books WHERE class_id = ? AND status = ?
        ORDER BY created_at DESC
      `).all(String(classId), String(options.status));
    }
    return db.prepare(`
      SELECT id, class_id, student_id, title, author, page_count, status, started_at, finished_at, created_at
      FROM student_books WHERE class_id = ?
      ORDER BY created_at DESC
    `).all(String(classId));
  }

  function upsertStudentBook(input) {
    const classId = String(input.class_id || '').trim();
    const studentId = String(input.student_id || '').trim();
    const title = String(input.title || '').trim();
    if (!classId || !studentId || !title) throw new Error('Sınıf, öğrenci ve kitap adı zorunludur.');
    const existing = listStudentBooks(classId).find(
      (b) => b.student_id === studentId && normalizeTitle(b.title) === normalizeTitle(title)
    );
    const status = input.status || 'completed';
    if (existing) {
      db.prepare('UPDATE student_books SET status = ?, author = COALESCE(?, author), page_count = COALESCE(?, page_count), started_at = COALESCE(?, started_at), finished_at = COALESCE(?, finished_at) WHERE id = ?')
        .run(status, input.author ?? null, input.page_count ?? null, input.started_at ?? null, input.finished_at ?? null, existing.id);
      return db.prepare('SELECT * FROM student_books WHERE id = ?').get(existing.id);
    }
    const id = crypto.randomUUID();
    db.prepare(`
      INSERT INTO student_books (id, class_id, student_id, title, author, page_count, status, started_at, finished_at, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, classId, studentId, title, input.author ?? null, input.page_count ?? null, status, input.started_at ?? null, input.finished_at ?? null, nowIso());
    return db.prepare('SELECT * FROM student_books WHERE id = ?').get(id);
  }

  // --- Öğretmenler / Kişiler (document_teachers) ---
  function listTeachers() {
    return db.prepare('SELECT id, full_name, branch, role, created_at, updated_at FROM document_teachers ORDER BY full_name').all();
  }

  function upsertTeacher(input) {
    const fullName = String(input.full_name || '').trim();
    if (!fullName) throw new Error('Ad soyad zorunludur.');
    const id = input.id ? String(input.id) : crypto.randomUUID();
    const ts = nowIso();
    db.prepare(`
      INSERT INTO document_teachers (id, full_name, branch, role, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        full_name = excluded.full_name,
        branch = excluded.branch,
        role = excluded.role,
        updated_at = excluded.updated_at
    `).run(id, fullName, input.branch ? String(input.branch) : null, input.role ? String(input.role) : null, ts, ts);
    return db.prepare('SELECT * FROM document_teachers WHERE id = ?').get(id);
  }

  function deleteTeacher(id) {
    return db.prepare('DELETE FROM document_teachers WHERE id = ?').run(String(id)).changes > 0;
  }

  // --- Toplantı / gündem şablonları (meeting_templates) ---
  function listMeetingTemplates(category) {
    const rows = category
      ? db.prepare('SELECT * FROM meeting_templates WHERE category = ? ORDER BY updated_at DESC').all(String(category))
      : db.prepare('SELECT * FROM meeting_templates ORDER BY updated_at DESC').all();
    return rows.map((r) => ({ ...r, payload: JSON.parse(r.payload) }));
  }

  function saveMeetingTemplate(input) {
    const title = String(input.title || '').trim();
    if (!title) throw new Error('Şablon başlığı zorunludur.');
    const id = input.id ? String(input.id) : crypto.randomUUID();
    const ts = nowIso();
    const serialized = JSON.stringify(input.payload ?? {});
    db.prepare(`
      INSERT INTO meeting_templates (id, title, category, payload, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        title = excluded.title,
        category = excluded.category,
        payload = excluded.payload,
        updated_at = excluded.updated_at
    `).run(id, title, input.category ? String(input.category) : null, serialized, ts, ts);
    const saved = db.prepare('SELECT * FROM meeting_templates WHERE id = ?').get(id);
    return { ...saved, payload: JSON.parse(saved.payload) };
  }

  function deleteMeetingTemplate(id) {
    return db.prepare('DELETE FROM meeting_templates WHERE id = ?').run(String(id)).changes > 0;
  }

  // --- Dosya meta kayıtları (account_files) ---
  function listFileRecords(category) {
    if (category && VALID_CATEGORIES.has(category)) {
      return db.prepare('SELECT id, name, relative_path, category, mime, size, sha256, created_at FROM account_files WHERE category = ? ORDER BY created_at DESC').all(category);
    }
    return db.prepare('SELECT id, name, relative_path, category, mime, size, sha256, created_at FROM account_files ORDER BY created_at DESC').all();
  }

  function getFileRecord(id) {
    return db.prepare('SELECT id, name, relative_path, category, mime, size, sha256, created_at FROM account_files WHERE id = ?').get(String(id)) || null;
  }

  function insertFileRecord(record) {
    db.prepare(`
      INSERT INTO account_files (id, name, relative_path, category, mime, size, sha256, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(record.id, record.name, record.relative_path, record.category, record.mime, record.size, record.sha256, nowIso());
    return getFileRecord(record.id);
  }

  function deleteFileRecord(id) {
    return db.prepare('DELETE FROM account_files WHERE id = ?').run(String(id)).changes > 0;
  }

  // --- Sınav yedekleri (exam_backups) ---
  function createExamBackup(label, payload) {
    const serialized = JSON.stringify(payload);
    const bytes = Buffer.byteLength(serialized, 'utf8');
    if (bytes > 10 * 1024 * 1024) throw new Error('Yedek 10 MB sınırını aşıyor.');
    const id = crypto.randomUUID();
    const digest = sha256(serialized);
    const questionCount = Array.isArray(payload?.questions) ? payload.questions.length : 0;
    const passageCount = Array.isArray(payload?.passages) ? payload.passages.length : 0;
    const examCount = Array.isArray(payload?.exams) ? payload.exams.length : 0;
    db.prepare(`
      INSERT INTO exam_backups (id, label, payload, sha256, bytes, question_count, passage_count, exam_count, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, String(label || 'Yerel yedek').slice(0, 120), serialized, digest, bytes, questionCount, passageCount, examCount, nowIso());
    return db.prepare('SELECT id, label, sha256, bytes, question_count, passage_count, exam_count, created_at FROM exam_backups WHERE id = ?').get(id);
  }

  function listExamBackups() {
    return db.prepare('SELECT id, label, sha256, bytes, question_count, passage_count, exam_count, created_at FROM exam_backups ORDER BY created_at DESC LIMIT 100').all();
  }

  function getExamBackup(id) {
    const row = db.prepare('SELECT * FROM exam_backups WHERE id = ?').get(String(id));
    if (!row) return null;
    return { ...row, payload: JSON.parse(row.payload) };
  }

  function deleteExamBackup(id) {
    return db.prepare('DELETE FROM exam_backups WHERE id = ?').run(String(id)).changes > 0;
  }

  return {
    dataRoot,
    dbPath,
    db,
    close,
    withTransaction,
    getPreference,
    savePreference,
    getExamStore,
    saveExamStore,
    listStudents,
    listClassIds,
    countStudents,
    upsertStudent,
    deleteStudent,
    syncRoster,
    listClassBooks,
    addClassBooks,
    listStudentBooks,
    upsertStudentBook,
    listTeachers,
    upsertTeacher,
    deleteTeacher,
    listMeetingTemplates,
    saveMeetingTemplate,
    deleteMeetingTemplate,
    listFileRecords,
    getFileRecord,
    insertFileRecord,
    deleteFileRecord,
    createExamBackup,
    listExamBackups,
    getExamBackup,
    deleteExamBackup,
  };
}

module.exports = {
  SCHEMA_VERSION,
  VALID_CATEGORIES,
  defaultDataRoot,
  openLocalDatabase,
  sha256,
};
