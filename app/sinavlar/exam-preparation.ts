import { classes } from "../data/school";
import { isDate } from "../planlama/plan-scope";
import { checkScenarioScope } from "./exam-scope-check";
import { eligibleScenarios, validScenarioCatalog } from "./meb-scenario-catalog-model";
import { validClassTeachingRecords } from "./teaching-outcomes-model";
import type { Scenario } from "./model";

export type PreparationContext = { classId: string; year: string; term: number; examNumber: number; examDate: string; scenarioId: string };
export function validPreparationContext(value: unknown): value is PreparationContext {
  if (!value || typeof value !== "object") return false;
  const v = value as PreparationContext;
  return classes.some(c => c.id === v.classId && c.grade === 5 && c.branch === "Türkçe")
    && typeof v.year === "string" && /^\d{4}[-–—]\d{4}$/.test(v.year)
    && [1, 2].includes(v.term) && Number.isInteger(v.examNumber) && v.examNumber >= 1 && v.examNumber <= 4
    && isDate(v.examDate) && typeof v.scenarioId === "string" && !!v.scenarioId;
}
export function preparationCheck(context: unknown, catalog: unknown, records: unknown, requested: string[] = []) {
  if (!validPreparationContext(context)) throw Error("Şube, yıl, dönem, yazılı, tarih ve MEB senaryosunu seçin.");
  if (!validScenarioCatalog(catalog)) throw Error("MEB senaryo kataloğu okunamadı veya boş.");
  if (!validClassTeachingRecords(records, context.classId)) throw Error("Şubenin işlenme kayıtları okunamadı veya yok.");
  const scenario = eligibleScenarios(catalog, context).find(s => s.id === context.scenarioId);
  if (!scenario) throw Error("Senaryo yıl, dönem ve yazılı numarasıyla uyuşmuyor.");
  const check = checkScenarioScope({ scenario, examDate: context.examDate, records, plan: null });
  if (!check.ready || check.verdict !== "compatible") throw Error(check.problem || check.issues.join(" "));
  if (requested.some(code => !scenario.requirements.some(r => r.outcome === code))) throw Error("İstenen çıktı seçilen MEB senaryosunda yok; başka çıktıyla değiştirilmedi.");
  return { scenario, check };
}
export function scenarioForBuilder(record: ReturnType<typeof preparationCheck>["scenario"]): Scenario {
  return { id: record.id, title: record.title, source: [record.sourceUrl, record.sourceDocument].filter(Boolean).join(" · "), subject: record.subject, grade: 5, program: record.year, requirements: record.requirements.map(r => ({ ...r })) };
}
export function sameDistribution(a: Scenario["requirements"], b: Scenario["requirements"]) {
  return a.length === b.length && new Set(a.map(r => r.outcome)).size === a.length && a.every(r => b.some(s => s.outcome === r.outcome && s.count === r.count));
}
