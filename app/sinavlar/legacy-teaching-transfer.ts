import { validLog, type TeachingEntry } from "../planlama/plan-scope";
import { recordError, upsertTeachingRecord, type ClassTeachingRecords } from "./teaching-outcomes-model";
export function legacyTeachingCandidates(value: unknown): TeachingEntry[] {
  if (!validLog(value)) throw Error("Eski öğretim kaydı okunamadı; aktarılmadı.");
  // Preserve every dated observation; the teacher selects the one to adopt.
  return value.entries.filter(e => !recordError({ ...e, status: e.status === "done" ? "done" : e.status === "partial" ? "in-progress" : "not-started", date: e.status === "not-done" ? "" : e.date }));
}
export function transferLegacyTeaching(data: ClassTeachingRecords, entry: TeachingEntry, now: string) {
  return upsertTeachingRecord(data, { outcome: entry.outcome, status: entry.status === "done" ? "done" : entry.status === "partial" ? "in-progress" : "not-started", date: entry.status === "not-done" ? "" : entry.date, note: entry.note }, now);
}
