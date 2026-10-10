import {officialScenarioSourceError} from "./meb-scenario-catalog-model";
import { officialGradeFiveOutcomes } from "./meb-2026-official-catalog";
import { resolveTaskTemplatesForOutcome } from "./grade5-question-skill-resolution";
import { isDate, type PlanScope } from "../planlama/plan-scope";
import { planPresence, recordFor, type ClassTeachingRecords } from "./teaching-outcomes-model";
import { unresolvedScopeItems, type ScenarioRecord, type ScenarioScopeItem } from "./meb-scenario-catalog-model";

export type CoverageState = "compatible" | "in-progress" | "not-taught" | "unmatched" | "not-paper";

export const coverageLabels: Record<CoverageState, string> = {
  compatible: "İşlendi ve kapsamla uyumlu",
  "in-progress": "İşleniyor",
  "not-taught": "Henüz işlenmedi",
  unmatched: "Eşleşmesi doğrulanamadı",
  "not-paper": "Kâğıt üzerinde yazılı sorusuyla ölçülmesi uygun değil",
};

export type CoverageRow = {
  outcome: string;
  title: string;
  count: number;
  state: CoverageState;
  reason: string;
  actual: string;
  plan: string;
  planConflict: boolean;
};

export type ScopeCheck = {
  ready: boolean;
  problem: string;
  rows: CoverageRow[];
  totalQuestions: number;
  counts: Record<CoverageState, number>;
  unresolvedScope: ScenarioScopeItem[];
  verdict: "compatible" | "has-issues";
  issues: string[];
  warnings: string[];
};

const officialByCode = new Map(officialGradeFiveOutcomes.map((outcome) => [outcome.code, outcome]));

// Kâğıt sorusu olarak uygun görev kurgusu yoksa (ör. akıcı okuma) yazılı sınav kapsamında ölçülemez.
export function paperMeasurable(outcome: string): boolean {
  const official = officialByCode.get(outcome);
  if (!official || official.assessmentContext !== "written") return false;
  return resolveTaskTemplatesForOutcome(outcome).some((entry) => entry.template.ordinaryPaperQuestionEligible);
}

const emptyCounts = (): Record<CoverageState, number> => ({ compatible: 0, "in-progress": 0, "not-taught": 0, unmatched: 0, "not-paper": 0 });
const fmt = (value: string) => (isDate(value) ? `${value.slice(8, 10)}.${value.slice(5, 7)}.${value.slice(0, 4)}` : value);

export function checkScenarioScope(input: {
  scenario: ScenarioRecord;
  examDate: string;
  records: ClassTeachingRecords | null;
  plan: PlanScope | null;
}): ScopeCheck {
  const { scenario, examDate, records, plan } = input;
  const base: ScopeCheck = { ready: false, problem: "", rows: [], totalQuestions: 0, counts: emptyCounts(), unresolvedScope: unresolvedScopeItems(scenario), verdict: "has-issues", issues: [], warnings: [] };
  if (!isDate(examDate)) return { ...base, problem: "Geçerli bir sınav tarihi girin." };
  if (!records) return { ...base, problem: "Şubenin işlenme kayıtları yüklenemedi; karşılaştırma yapılmadı." };

  const rows: CoverageRow[] = scenario.requirements.map(({ outcome, count }) => {
    const official = officialByCode.get(outcome);
    const presence = planPresence(outcome, plan);
    const record = recordFor(records, outcome);
    const actual = record ? `${record.status === "done" ? "İşlendi" : record.status === "in-progress" ? "İşleniyor" : "Henüz işlenmedi"}${record.date ? " · " + fmt(record.date) : ""}` : "Kayıt yok";
    const row = (state: CoverageState, reason: string, planConflict = false, planText = ""): CoverageRow => ({ outcome, title: official?.title ?? "Resmî katalogda bulunamadı", count, state, reason, actual, plan: planText, planConflict });

    const planText = presence.state === "no-plan" ? "Yıllık plan seçilmedi" : presence.state === "absent" ? "Planda bulunmuyor" : `Planda · ${presence.ranges}${presence.verified ? "" : " (tema eşleşmesi doğrulanmadı)"}`;
    if (!official) return row("unmatched", "Bu kod resmî 5. sınıf kataloğunda yok; başka çıktıyla eşleştirilmedi.", false, planText);
    if (!paperMeasurable(outcome)) return row("not-paper", "Çıktı performans, süreç gözlemi veya sözlü/dinleme ortamı gerektirir; yazılı sınav sorusu olarak kullanılamaz.", false, planText);

    let state: CoverageState;
    let reason: string;
    if (!record || record.status === "not-started") {
      state = "not-taught";
      reason = record ? "Öğretmen bu çıktıyı henüz işlenmedi olarak işaretlemiş." : "Bu şube için işlenme kaydı yok.";
    } else if (record.status === "done") {
      if (record.date < examDate) { state = "compatible"; reason = `İşlenme tarihi (${fmt(record.date)}) sınav tarihinden (${fmt(examDate)}) önce.`; }
      else { state = "not-taught"; reason = `İşlenme tarihi (${fmt(record.date)}) sınav tarihinden (${fmt(examDate)}) sonra veya aynı gün; sınav tarihinde işlenmiş sayılmaz.`; }
    } else if (record.date && record.date > examDate) {
      state = "not-taught";
      reason = `İşlenmeye ${fmt(record.date)} tarihinde başlanmış; sınav tarihinden (${fmt(examDate)}) sonra.`;
    } else {
      state = "in-progress";
      reason = "Sınav tarihinde işlenmesi sürüyor; tamamlandığı kaydedilmedi.";
    }

    // Plan yalnızca karşılaştırma bilgisidir; durumu değiştirmez.
    let planConflict = false;
    if (presence.state === "present") {
      if (state === "compatible" && presence.start > examDate) planConflict = true;
      if ((state === "not-taught" || state === "in-progress") && presence.end < examDate) planConflict = true;
    }
    return row(state, reason, planConflict, planText);
  });

  const counts = emptyCounts();
  for (const item of rows) counts[item.state] += 1;
  const issues: string[] = [];
  for (const item of rows) if (item.state !== "compatible") issues.push(`${item.outcome}: ${coverageLabels[item.state]}`);
  const sourceError=officialScenarioSourceError(scenario.sourceUrl);if(sourceError)issues.push(sourceError);
  if (scenario.verification !== "verified") issues.push("Senaryo kaynakla doğrulanmadı.");
  for (const item of base.unresolvedScope) issues.push(`Konu/içerik "${item.text.slice(0, 50)}" için çıktı eşleşmesi onaylanmadı.`);
  const warnings = rows.filter(item => item.planConflict).map(item => `${item.outcome}: yıllık plan ile işlenme kaydı çelişiyor; tarihleri kontrol edin. Fiilî kayıt esas alındı.`);

  return {
    ...base, ready: true, rows, counts,
    totalQuestions: rows.reduce((sum, item) => sum + item.count, 0),
    issues, warnings,
    verdict: issues.length ? "has-issues" : "compatible",
  };
}
