import type { Store } from "./model";

/** Conservatively combine separate records; never overwrite records with the same ID and differing contents. */
export function mergeSeparateExamRecords(local: Store, cloud: Store): { store: Store; conflicts: string[]; added: number } {
  const conflicts: string[] = [];
  let added = 0;
  const merge = <T extends {id: string}>(label: string, localRows: T[], cloudRows: T[]): T[] => {
    const result = [...cloudRows];
    const existing = new Map(cloudRows.map(row => [row.id, row]));
    for (const row of localRows) {
      const matching = existing.get(row.id);
      if (!matching) { result.push(row); existing.set(row.id, row); added++; }
      else if (JSON.stringify(matching) !== JSON.stringify(row)) conflicts.push(`${label}: ${row.id}`);
    }
    return result;
  };
  const store: Store = {
    ...cloud,
    questions: merge("Soru", local.questions, cloud.questions),
    scenarios: merge("Senaryo", local.scenarios, cloud.scenarios),
    exams: merge("Sınav", local.exams, cloud.exams),
    passages: merge("Metin", local.passages || [], cloud.passages || []),
  };
  // Review/audit records cannot safely be reconciled without their full history.
  if (JSON.stringify(local.removedQuestions || []) !== JSON.stringify(cloud.removedQuestions || [])) {
    conflicts.push("Silinen soru geçmişi");
  }
  return {store, conflicts, added};
}
