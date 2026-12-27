'use strict';

const { openLocalDatabase } = require('../local-data/database.cjs');
const { createLocalFileStore } = require('../local-data/file-store.cjs');
const { exportFullBackup, verifyFullBackup, restoreFullBackup } = require('../local-data/backup.cjs');

/**
 * Electron ana sürecine Supabase'siz yerel SQLite + dosya + yedekleme IPC kanallarını kaydeder.
 * Yalnızca güvenilir uygulama penceresinden gelen istekler kabul edilir.
 */
function registerLocalIpc({ ipcMain, dialog, getWindow, isTrustedSender, dataRoot }) {
  const localDb = openLocalDatabase({ dataRoot });
  const fileStore = createLocalFileStore(localDb);

  function handle(channel, fn) {
    ipcMain.handle(channel, async (event, ...args) => {
      if (isTrustedSender && !isTrustedSender(event)) {
        throw new Error('Güvenilmeyen pencereden gelen yerel veri isteği reddedildi.');
      }
      return fn(...args);
    });
  }

  // Sistem bilgisi
  handle('teacher-local:info', () => ({
    dataRoot: localDb.dataRoot,
    dbPath: localDb.dbPath,
    filesRoot: fileStore.filesRoot,
    studentCount: localDb.countStudents(),
    fileCount: localDb.listFileRecords().length,
  }));

  // Tercihler (account_preferences)
  handle('teacher-local:pref:get', (key) => localDb.getPreference(key));
  handle('teacher-local:pref:save', (key, payload, expectedRevision) =>
    localDb.savePreference(key, payload, expectedRevision)
  );

  // Sınav deposu (exam_account_store)
  handle('teacher-local:exam-store:get', () => localDb.getExamStore());
  handle('teacher-local:exam-store:save', (store, expectedRevision) =>
    localDb.saveExamStore(store, expectedRevision)
  );

  // Öğrenciler (students) — tüm sınıflar (5-8)
  handle('teacher-local:students:list', (classId) => localDb.listStudents(classId));
  handle('teacher-local:students:classes', () => localDb.listClassIds());
  handle('teacher-local:students:count', (classId) => localDb.countStudents(classId));
  handle('teacher-local:students:upsert', (student) => localDb.upsertStudent(student));
  handle('teacher-local:students:delete', (id) => localDb.deleteStudent(id));
  handle('teacher-local:students:sync-roster', (classId, sourceStudents, options) =>
    localDb.syncRoster(classId, sourceStudents, options)
  );

  // Kitaplar (class_books & student_books)
  handle('teacher-local:books:class-list', (classId) => localDb.listClassBooks(classId));
  handle('teacher-local:books:class-add', (classId, books) => localDb.addClassBooks(classId, books));
  handle('teacher-local:books:student-list', (classId, options) => localDb.listStudentBooks(classId, options));
  handle('teacher-local:books:student-upsert', (book) => localDb.upsertStudentBook(book));

  // Evrak Merkezi öğretmen/kişiler (document_teachers)
  handle('teacher-local:teachers:list', () => localDb.listTeachers());
  handle('teacher-local:teachers:upsert', (teacher) => localDb.upsertTeacher(teacher));
  handle('teacher-local:teachers:delete', (id) => localDb.deleteTeacher(id));

  // Toplantı şablonları (meeting_templates)
  handle('teacher-local:templates:list', (category) => localDb.listMeetingTemplates(category));
  handle('teacher-local:templates:save', (template) => localDb.saveMeetingTemplate(template));
  handle('teacher-local:templates:delete', (id) => localDb.deleteMeetingTemplate(id));

  // Yerel dosyalar (account_files — tek kopya)
  handle('teacher-local:files:list', (category) => fileStore.list(category));
  handle('teacher-local:files:save-bytes', (name, bytes, category) => fileStore.saveBytes(name, bytes, category));
  handle('teacher-local:files:pick-and-import', async (category) => {
    const win = getWindow?.();
    const res = await dialog.showOpenDialog(win, {
      title: 'Arşive eklenecek dosyayı seç',
      properties: ['openFile'],
      filters: [
        { name: 'Desteklenen belgeler', extensions: ['pdf', 'docx', 'xlsx', 'txt', 'jpg', 'jpeg', 'png', 'webp', 'wav', 'mp3'] },
      ],
    });
    if (res.canceled || !res.filePaths?.[0]) return { cancelled: true };
    const record = fileStore.importFromPath(res.filePaths[0], { category });
    return { cancelled: false, file: record };
  });
  handle('teacher-local:files:read', (id) => {
    const found = fileStore.readFile(id);
    if (!found) return null;
    return { record: found.record, bytes: found.bytes };
  });
  handle('teacher-local:files:delete', (id) => fileStore.remove(id));

  // Sınav yerel yedekleri (exam_backups)
  handle('teacher-local:exam-backups:list', () => localDb.listExamBackups());
  handle('teacher-local:exam-backups:create', (label, payload) => localDb.createExamBackup(label, payload));
  handle('teacher-local:exam-backups:get', (id) => localDb.getExamBackup(id));
  handle('teacher-local:exam-backups:delete', (id) => localDb.deleteExamBackup(id));

  // Tam yedek alma / doğrulama / geri yükleme
  handle('teacher-local:backup:export-dialog', async () => {
    const win = getWindow?.();
    const res = await dialog.showOpenDialog(win, {
      title: 'Yedeğin kaydedileceği klasörü seç',
      properties: ['openDirectory', 'createDirectory'],
    });
    if (res.canceled || !res.filePaths?.[0]) return { cancelled: true };
    const manifest = exportFullBackup(localDb, res.filePaths[0]);
    return { cancelled: false, path: res.filePaths[0], manifest };
  });
  handle('teacher-local:backup:verify', (dirPath) => verifyFullBackup(dirPath));
  handle('teacher-local:backup:restore-from', (dirPath) => {
    localDb.close();
    return restoreFullBackup(dirPath, localDb.dataRoot);
  });

  return {
    localDb,
    fileStore,
    close: () => localDb.close(),
  };
}

module.exports = { registerLocalIpc };
