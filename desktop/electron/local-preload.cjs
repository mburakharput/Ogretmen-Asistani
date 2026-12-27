'use strict';

const { contextBridge, ipcRenderer } = require('electron');

// Mevcut imzalı güncelleme köprüsünü koru
contextBridge.exposeInMainWorld('teacherSignedUpdates', Object.freeze({
  check: () => ipcRenderer.invoke('teacher-update:check'),
  download: () => ipcRenderer.invoke('teacher-update:download'),
}));

// Tamamen yerel (Supabase'siz) SQLite + dosya deposu köprüsü
contextBridge.exposeInMainWorld('teacherLocal', Object.freeze({
  info: () => ipcRenderer.invoke('teacher-local:info'),

  preferences: Object.freeze({
    get: (key) => ipcRenderer.invoke('teacher-local:pref:get', key),
    save: (key, payload, expectedRevision) =>
      ipcRenderer.invoke('teacher-local:pref:save', key, payload, expectedRevision),
  }),

  examStore: Object.freeze({
    get: () => ipcRenderer.invoke('teacher-local:exam-store:get'),
    save: (store, expectedRevision) =>
      ipcRenderer.invoke('teacher-local:exam-store:save', store, expectedRevision),
  }),

  students: Object.freeze({
    list: (classId) => ipcRenderer.invoke('teacher-local:students:list', classId),
    classes: () => ipcRenderer.invoke('teacher-local:students:classes'),
    count: (classId) => ipcRenderer.invoke('teacher-local:students:count', classId),
    upsert: (student) => ipcRenderer.invoke('teacher-local:students:upsert', student),
    delete: (id) => ipcRenderer.invoke('teacher-local:students:delete', id),
    syncRoster: (classId, sourceStudents, options) =>
      ipcRenderer.invoke('teacher-local:students:sync-roster', classId, sourceStudents, options),
  }),

  books: Object.freeze({
    listClassBooks: (classId) => ipcRenderer.invoke('teacher-local:books:class-list', classId),
    addClassBooks: (classId, books) => ipcRenderer.invoke('teacher-local:books:class-add', classId, books),
    listStudentBooks: (classId, options) => ipcRenderer.invoke('teacher-local:books:student-list', classId, options),
    upsertStudentBook: (book) => ipcRenderer.invoke('teacher-local:books:student-upsert', book),
  }),

  teachers: Object.freeze({
    list: () => ipcRenderer.invoke('teacher-local:teachers:list'),
    upsert: (teacher) => ipcRenderer.invoke('teacher-local:teachers:upsert', teacher),
    delete: (id) => ipcRenderer.invoke('teacher-local:teachers:delete', id),
  }),

  templates: Object.freeze({
    list: (category) => ipcRenderer.invoke('teacher-local:templates:list', category),
    save: (template) => ipcRenderer.invoke('teacher-local:templates:save', template),
    delete: (id) => ipcRenderer.invoke('teacher-local:templates:delete', id),
  }),

  files: Object.freeze({
    list: (category) => ipcRenderer.invoke('teacher-local:files:list', category),
    saveBytes: (name, bytes, category) => ipcRenderer.invoke('teacher-local:files:save-bytes', name, bytes, category),
    pickAndImport: (category) => ipcRenderer.invoke('teacher-local:files:pick-and-import', category),
    read: (id) => ipcRenderer.invoke('teacher-local:files:read', id),
    delete: (id) => ipcRenderer.invoke('teacher-local:files:delete', id),
  }),

  examBackups: Object.freeze({
    list: () => ipcRenderer.invoke('teacher-local:exam-backups:list'),
    create: (label, payload) => ipcRenderer.invoke('teacher-local:exam-backups:create', label, payload),
    get: (id) => ipcRenderer.invoke('teacher-local:exam-backups:get', id),
    delete: (id) => ipcRenderer.invoke('teacher-local:exam-backups:delete', id),
  }),

  backup: Object.freeze({
    exportDialog: () => ipcRenderer.invoke('teacher-local:backup:export-dialog'),
    verify: (dirPath) => ipcRenderer.invoke('teacher-local:backup:verify', dirPath),
    restoreFrom: (dirPath) => ipcRenderer.invoke('teacher-local:backup:restore-from', dirPath),
  }),
}));
