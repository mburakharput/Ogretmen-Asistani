'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { openLocalDatabase } = require('../local-data/database.cjs');
const { createLocalFileStore } = require('../local-data/file-store.cjs');
const { exportFullBackup, verifyFullBackup, restoreFullBackup } = require('../local-data/backup.cjs');

function makeTempDir(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

test('SQLite preferences ve exam store revizyon kilidiyle çalışır', () => {
  const dir = makeTempDir('oa-sqlite-pref-');
  const localDb = openLocalDatabase({ dataRoot: dir });
  try {
    assert.equal(localDb.getPreference('profile').revision, 0);
    const first = localDb.savePreference('profile', { academicYear: '2026-2027' }, 0);
    assert.equal(first.conflict, false);
    assert.equal(first.revision, 1);

    const stale = localDb.savePreference('profile', { academicYear: '2025-2026' }, 0);
    assert.equal(stale.conflict, true);
    assert.equal(stale.revision, 1);
    assert.deepEqual(localDb.getPreference('profile').payload, { academicYear: '2026-2027' });

    const exam1 = localDb.saveExamStore({ exams: [{ id: 'e1' }] }, 0);
    assert.equal(exam1.conflict, false);
    assert.equal(exam1.revision, 1);
    assert.equal(localDb.getExamStore().store.exams.length, 1);
  } finally {
    localDb.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('syncRoster 5-8. sınıfları destekler ve hata anında rollback yapar', () => {
  const dir = makeTempDir('oa-sqlite-roster-');
  const localDb = openLocalDatabase({ dataRoot: dir });
  try {
    // 8. sınıf öğrenci listesi (eski API'deki grade===5 kısıtı kalktı)
    const initial = localDb.syncRoster('8-a', [
      { no: '10', firstName: 'Ayşe', lastName: 'Yılmaz' },
      { no: '12', firstName: 'Mehmet', lastName: 'Kaya' },
    ]);
    assert.deepEqual(initial, { inserted: 2, updated: 0, removed: 0, total: 2 });
    assert.equal(localDb.countStudents('8-a'), 2);
    assert.deepEqual(localDb.listClassIds(), ['8-a']);

    // Yinelenen numara hatası -> rollback, mevcut kayıtlar bozulmaz
    assert.throws(() => {
      localDb.syncRoster('8-a', [
        { no: '10', firstName: 'Ayşe', lastName: 'Yeni' },
        { no: '010', firstName: 'Çakışan', lastName: 'Öğrenci' },
      ]);
    }, /Yinelenen/);
    assert.equal(localDb.listStudents('8-a')[0].last_name, 'Yılmaz');

    // removeMissing ile güncelleme ve silme atomik
    const synced = localDb.syncRoster(
      '8-a',
      [{ no: '10', firstName: 'Ayşe', lastName: 'Demir' }],
      { removeMissing: true }
    );
    assert.deepEqual(synced, { inserted: 0, updated: 1, removed: 1, total: 1 });
    assert.equal(localDb.listStudents('8-a')[0].last_name, 'Demir');
  } finally {
    localDb.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('Kitap, öğretmen ve toplantı şablonu kayıtları yerel SQLite üzerinde çalışır', () => {
  const dir = makeTempDir('oa-sqlite-entities-');
  const localDb = openLocalDatabase({ dataRoot: dir });
  try {
    const student = localDb.upsertStudent({
      class_id: '6-b',
      student_no: '7',
      first_name: 'Zeynep',
      last_name: 'Ak',
    });
    assert.equal(localDb.addClassBooks('6-b', [{ title: 'Küçük Prens', page_count: 96 }, { title: 'küçük prens' }]).added, 1);
    const book = localDb.upsertStudentBook({ class_id: '6-b', student_id: student.id, title: 'Küçük Prens', status: 'completed' });
    assert.equal(book.status, 'completed');
    assert.equal(localDb.listStudentBooks('6-b', { status: 'completed' }).length, 1);

    const teacher = localDb.upsertTeacher({ full_name: 'Ali Veli', branch: 'Türkçe', role: 'Öğretmen' });
    assert.equal(localDb.listTeachers().length, 1);
    assert.equal(localDb.deleteTeacher(teacher.id), true);

    const tpl = localDb.saveMeetingTemplate({ title: 'Sene Başı Zümre', category: 'zumre', payload: { items: ['Gündem 1'] } });
    assert.equal(localDb.listMeetingTemplates('zumre').length, 1);
    assert.equal(localDb.deleteMeetingTemplate(tpl.id), true);
  } finally {
    localDb.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('Yerel dosya deposu orijinal dosya silinse bile kopyayı korur ve path traversal engeller', () => {
  const dir = makeTempDir('oa-files-');
  const externalDir = makeTempDir('oa-ext-');
  const localDb = openLocalDatabase({ dataRoot: dir });
  const fileStore = createLocalFileStore(localDb);
  try {
    const originalPath = path.join(externalDir, 'ornek-not.txt');
    fs.writeFileSync(originalPath, 'Öğretmen Asistanı yerel arşiv testi', 'utf8');

    const record = fileStore.importFromPath(originalPath, { category: 'exam' });
    // Orijinal dosyayı sil -> uygulama kendi kopyasından okumaya devam etmeli
    fs.rmSync(originalPath);
    const read = fileStore.readFile(record.id);
    assert.ok(read);
    assert.equal(read.bytes.toString('utf8'), 'Öğretmen Asistanı yerel arşiv testi');

    assert.throws(() => fileStore.resolveSafePath('../gizli.txt'), /Geçersiz dosya yolu/);
    assert.equal(fileStore.remove(record.id), true);
    assert.equal(fileStore.readFile(record.id), null);
  } finally {
    localDb.close();
    fs.rmSync(dir, { recursive: true, force: true });
    fs.rmSync(externalDir, { recursive: true, force: true });
  }
});

test('Tam yedekleme ve geri yükleme SHA-256 doğrulaması ile tüm veriyi ve dosyaları taşır', () => {
  const sourceRoot = makeTempDir('oa-src-');
  const backupDir = makeTempDir('oa-bak-');
  const restoreRoot = makeTempDir('oa-dst-');
  const srcDb = openLocalDatabase({ dataRoot: sourceRoot });
  const srcFiles = createLocalFileStore(srcDb);
  try {
    srcDb.upsertStudent({ class_id: '7-a', student_no: '1', first_name: 'Deniz', last_name: 'Yıldız' });
    srcDb.savePreference('school', { name: 'Atatürk Ortaokulu' }, 0);
    const savedFile = srcFiles.saveBytes('plan.txt', Buffer.from('Haftalık plan', 'utf8'), 'plan');

    const manifest = exportFullBackup(srcDb, backupDir);
    assert.equal(manifest.files.length, 1);
    assert.ok(verifyFullBackup(backupDir));

    const restoreResult = restoreFullBackup(backupDir, restoreRoot);
    assert.equal(restoreResult.restored, true);
    assert.equal(restoreResult.files, 1);

    const dstDb = openLocalDatabase({ dataRoot: restoreRoot });
    const dstFiles = createLocalFileStore(dstDb);
    try {
      assert.equal(dstDb.listStudents('7-a')[0].first_name, 'Deniz');
      assert.deepEqual(dstDb.getPreference('school').payload, { name: 'Atatürk Ortaokulu' });
      assert.equal(dstFiles.readFile(savedFile.id).bytes.toString('utf8'), 'Haftalık plan');
    } finally {
      dstDb.close();
    }
  } finally {
    srcDb.close();
    fs.rmSync(sourceRoot, { recursive: true, force: true });
    fs.rmSync(backupDir, { recursive: true, force: true });
    fs.rmSync(restoreRoot, { recursive: true, force: true });
  }
});
