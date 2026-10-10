import { officialGradeFiveOutcomes } from "./meb-2026-official-catalog";
import { isDate, planTimeRanges, type PlanScope } from "../planlama/plan-scope";

export type TeachingStatus = "not-started" | "in-progress" | "done";

export const teachingStatusLabels: Record<TeachingStatus, string> = {
  "not-started": "Henüz işlenmedi",
  "in-progress": "İşleniyor",
  done: "İşlendi",
};

export type OutcomeTeachingRecord = {
  outcome: string;
  status: TeachingStatus;
  // İşlendi için işlenme tarihi, İşleniyor için isteğe bağlı başlangıç tarihi.
  date: string;
  note: string;
  updatedAt: string;
  dateSource?: "plan-timetable";
};

export type ClassTeachingRecords = { version: 1; classId: string; records: OutcomeTeachingRecord[]; history?: OutcomeTeachingRecord[] };

export const teachingKey = (classId: string) => `teaching-outcomes-v1:${classId}`;

const outcomeCodes = new Set(officialGradeFiveOutcomes.map((outcome) => outcome.code));
const statuses = new Set<string>(["not-started", "in-progress", "done"]);
const validTimestamp = (value: unknown) => typeof value === "string" && Number.isFinite(Date.parse(value));

export const emptyClassRecords = (classId: string): ClassTeachingRecords => ({ version: 1, classId, records: [] });

export function recordError(input: { outcome: string; status: string; date: string; note: string; dateSource?: "plan-timetable" }): string {
  if (!outcomeCodes.has(input.outcome)) return "Öğrenme çıktısı resmî 5. sınıf kataloğunda yok.";
  if (!statuses.has(input.status)) return "İşlenme durumu geçersiz.";
  if (input.date !== "" && !isDate(input.date)) return "İşlenme tarihi geçerli değil.";
  if (input.status === "done" && !input.date) return "İşlendi durumu için işlenme tarihi gerekir.";
  if (input.status === "not-started" && input.date) return "Henüz işlenmedi durumunda tarih girilmez.";
  if (input.dateSource !== undefined && (input.dateSource !== "plan-timetable" || input.status !== "done")) return "Tarih kaynağı geçersiz.";
  if (input.note.length > 500) return "Açıklama en fazla 500 karakter olabilir.";
  return "";
}

export function validClassTeachingRecords(value: unknown, classId: string): value is ClassTeachingRecords {
  if (!value || typeof value !== "object") return false;
  const data = value as ClassTeachingRecords;
  if (data.version !== 1 || data.classId !== classId || !Array.isArray(data.records) || data.records.length > outcomeCodes.size) return false;
  const validRecord = (item: OutcomeTeachingRecord) => item && typeof item.note === "string" && typeof item.date === "string" && validTimestamp(item.updatedAt) && !recordError(item);
  return data.records.every(validRecord)
    && (data.history === undefined || Array.isArray(data.history) && data.history.every(validRecord))
    && new Set(data.records.map((item) => item.outcome)).size === data.records.length;
}

export const recordFor = (data: ClassTeachingRecords | null, outcome: string) => data?.records.find((item) => item.outcome === outcome);

export function upsertTeachingRecord(
  data: ClassTeachingRecords,
  input: { outcome: string; status: TeachingStatus; date: string; note: string; dateSource?: "plan-timetable" },
  now: string,
): ClassTeachingRecords {
  const error = recordError(input);
  if (error) throw new Error(error);
  const record: OutcomeTeachingRecord = { ...input, note: input.note.trim(), updatedAt: now };
  const previous = data.records.find(item => item.outcome === input.outcome);
  return { ...data, ...(previous ? { history: [...(data.history ?? []), { ...previous }] } : {}), records: [...data.records.filter((item) => item.outcome !== input.outcome), record].sort((a, b) => a.outcome.localeCompare(b.outcome, "tr", { numeric: true })) };
}

export type PlanPresence = {
  state: "no-plan" | "absent" | "present";
  verified: boolean;
  ranges: string;
  start: string;
  end: string;
};

// Plan yalnızca planlanan zamanı bildirir; fiilî işlenme durumunu belirlemez.
export function planPresence(outcome: string, plan: PlanScope | null): PlanPresence {
  if (!plan) return { state: "no-plan", verified: false, ranges: "", start: "", end: "" };
  const weeks = plan.weeks.filter((week) => (week.explicit ? week.outcomes.includes(outcome) : week.themeIds.some((id) => plan.themes.some((theme) => theme.id === id && theme.outcomes.includes(outcome)))));
  if (!weeks.length) return { state: "absent", verified: false, ranges: "", start: "", end: "" };
  const verified = weeks.some((week) => week.explicit || week.themeIds.some((id) => plan.themes.some((theme) => theme.id === id && theme.verified && theme.outcomes.includes(outcome))));
  const starts = weeks.map((week) => week.start).sort();
  const ends = weeks.map((week) => week.end).sort();
  return { state: "present", verified, ranges: planTimeRanges(weeks), start: starts[0], end: ends[ends.length - 1] };
}
