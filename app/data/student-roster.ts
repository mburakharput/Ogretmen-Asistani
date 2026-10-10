export const studentRosterChanged = "student-roster-changed";
export function studentNumber(value: unknown): string {
  const text = String(value ?? "").trim();
  if (!/^\d+$/.test(text) || !Number.isSafeInteger(Number(text)) || Number(text) < 1) throw Error("Öğrenci numarası geçersiz.");
  return String(Number(text));
}
export function isPermanentlyAbsent(value: string | number, selected: readonly string[] = []): boolean {
  return selected.includes(String(value));
}
export function sortStudentRoster<T extends { student_no: string | number }>(students: T[], selected: readonly string[] = []): T[] {
  return [...students].sort((a, b) => Number(isPermanentlyAbsent(a.student_no, selected)) - Number(isPermanentlyAbsent(b.student_no, selected)) || String(a.student_no).localeCompare(String(b.student_no), "tr", { numeric: true }));
}
export function splitStudentRoster<T extends { student_no: string | number }>(students: T[], selected: readonly string[] = []) {
  const sorted = sortStudentRoster(students, selected);
  return { regular: sorted.filter(s => !isPermanentlyAbsent(s.student_no, selected)), permanentlyAbsent: sorted.filter(s => isPermanentlyAbsent(s.student_no, selected)) };
}
