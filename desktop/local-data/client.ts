// Ön yüz bileşenlerinin Supabase yerine doğrudan kullanacağı tipli yerel veri istemcisi.

export type LocalStudent = {
  id: string;
  class_id: string;
  student_no: string;
  first_name: string;
  last_name: string;
  bep: boolean;
  inclusion: boolean;
  created_at: string;
  updated_at: string;
};

export type LocalFileRecord = {
  id: string;
  name: string;
  relative_path: string;
  category: "exam" | "plan" | "reading" | "document";
  mime: string;
  size: number;
  sha256: string;
  created_at: string;
};

export type LocalTeacher = {
  id: string;
  full_name: string;
  branch: string | null;
  role: string | null;
  created_at: string;
  updated_at: string;
};

export type LocalPreferenceResult<T = unknown> = {
  key: string;
  payload: T | null;
  revision: number;
  updatedAt: string | null;
};

export type SaveRevisionResult = {
  conflict: boolean;
  revision: number;
  updatedAt?: string;
};

export type RosterSyncResult = {
  inserted: number;
  updated: number;
  removed: number;
  total: number;
};

export interface TeacherLocalBridge {
  info(): Promise<{ dataRoot: string; dbPath: string; filesRoot: string; studentCount: number; fileCount: number }>;
  preferences: {
    get<T = unknown>(key: string): Promise<LocalPreferenceResult<T>>;
    save(key: string, payload: unknown, expectedRevision?: number | null): Promise<SaveRevisionResult>;
  };
  examStore: {
    get<T = unknown>(): Promise<{ store: T | null; revision: number; updatedAt: string | null }>;
    save(store: unknown, expectedRevision?: number | null): Promise<SaveRevisionResult>;
  };
  students: {
    list(classId?: string): Promise<LocalStudent[]>;
    classes(): Promise<string[]>;
    count(classId?: string): Promise<number>;
    upsert(student: Partial<LocalStudent> & Pick<LocalStudent, "class_id" | "student_no" | "first_name" | "last_name">): Promise<LocalStudent>;
    delete(id: string): Promise<boolean>;
    syncRoster(
      classId: string,
      sourceStudents: Array<{ student_no?: string; no?: string; first_name?: string; firstName?: string; last_name?: string; lastName?: string; bep?: boolean; inclusion?: boolean }>,
      options?: { removeMissing?: boolean }
    ): Promise<RosterSyncResult>;
  };
  books: {
    listClassBooks(classId: string): Promise<Array<{ id: string; class_id: string; title: string; author: string | null; page_count: number | null; created_at: string }>>;
    addClassBooks(classId: string, books: Array<{ title: string; author?: string | null; page_count?: number | null }>): Promise<{ added: number }>;
    listStudentBooks(classId: string, options?: { status?: string }): Promise<Array<{ id: string; class_id: string; student_id: string; title: string; author: string | null; page_count: number | null; status: string; started_at: string | null; finished_at: string | null; created_at: string }>>;
    upsertStudentBook(book: { class_id: string; student_id: string; title: string; author?: string | null; page_count?: number | null; status?: string; started_at?: string | null; finished_at?: string | null }): Promise<unknown>;
  };
  teachers: {
    list(): Promise<LocalTeacher[]>;
    upsert(teacher: { id?: string; full_name: string; branch?: string | null; role?: string | null }): Promise<LocalTeacher>;
    delete(id: string): Promise<boolean>;
  };
  templates: {
    list(category?: string): Promise<Array<{ id: string; title: string; category: string | null; payload: unknown; created_at: string; updated_at: string }>>;
    save(template: { id?: string; title: string; category?: string | null; payload: unknown }): Promise<unknown>;
    delete(id: string): Promise<boolean>;
  };
  files: {
    list(category?: LocalFileRecord["category"]): Promise<LocalFileRecord[]>;
    saveBytes(name: string, bytes: Uint8Array, category?: LocalFileRecord["category"]): Promise<LocalFileRecord>;
    pickAndImport(category?: LocalFileRecord["category"]): Promise<{ cancelled: boolean; file?: LocalFileRecord }>;
    read(id: string): Promise<{ record: LocalFileRecord; bytes: Uint8Array } | null>;
    delete(id: string): Promise<boolean>;
  };
  examBackups: {
    list(): Promise<Array<{ id: string; label: string; sha256: string; bytes: number; question_count: number; passage_count: number; exam_count: number; created_at: string }>>;
    create(label: string, payload: unknown): Promise<unknown>;
    get(id: string): Promise<{ id: string; label: string; payload: unknown; sha256: string; bytes: number; created_at: string } | null>;
    delete(id: string): Promise<boolean>;
  };
  backup: {
    exportDialog(): Promise<{ cancelled: boolean; path?: string; manifest?: unknown }>;
    verify(dirPath: string): Promise<unknown>;
    restoreFrom(dirPath: string): Promise<{ restored: boolean; files: number; createdAt: string }>;
  };
}

declare global {
  interface Window {
    teacherLocal?: TeacherLocalBridge;
  }
}

export function getLocalDesktop(): TeacherLocalBridge {
  if (typeof window === "undefined" || !window.teacherLocal) {
    throw new Error("Bu işlem Öğretmen Asistanı masaüstü uygulamasının yerel veri köprüsünü gerektirir.");
  }
  return window.teacherLocal;
}

export function isLocalDesktopAvailable(): boolean {
  return typeof window !== "undefined" && Boolean(window.teacherLocal);
}
