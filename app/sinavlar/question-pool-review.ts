import reviewed from "./reviewed-question-pool-2026-10-10.json";
import type { Question, Store } from "./model";
import { resolveSkillsForOutcome } from "./grade5-question-skill-resolution";
import { questionTypeCatalog } from "./outcome-skill-catalog";

const normalize = (value: string) => value.replace(/\s+/g, " ").trim();
type Review = { decision: "retain" | "remove" | "repair"; reason: string; skillIds: string[]; questionType?: string };
// These are the 89 question bodies actually read on 10 October, not keyword-based grading of new questions.
export function reviewQuestion(q: Question): Review | null {
  if (q.grade !== 5 || q.subject !== "Türkçe") return null;
  const row = reviewed.find(r => r.outcome === q.outcome && normalize(r.text) === normalize(q.text)
    && normalize(r.passage) === normalize(q.sharedPassage?.text || "")
    && normalize(r.answer) === normalize(q.answer) && normalize(r.rubric) === normalize(q.rubric));
  if (!row) return null;
  if (row.requiresMissingVisual && (q.images?.length || q.sharedPassage?.image || q.layout?.entries?.length || q.layout?.puzzle?.length)) {
    return { decision: "repair", reason: "Ekli materyal mevcut. Grafik ile cevap ve ölçüt eşleşmesi ayrıca incelenmeli; eksik görsel gerekçesiyle çıkarılmadı.", skillIds: [] };
  }
  const available = new Set(resolveSkillsForOutcome(q.outcome).selectedSkills.map(s => s.id));
  if (row.decision === "retain" && (!row.skillIds.length || row.skillIds.some(id => !available.has(id)) || !questionTypeCatalog.some(t => t.id === row.questionType))) {
    return { decision: "repair", reason: "İncelenen alt beceri veya soru türü güncel katalogda bulunamadı; başka beceriye geçilmedi.", skillIds: [] };
  }
  return { decision: row.decision as Review["decision"], reason: row.reason, skillIds: row.skillIds, questionType: row.questionType };
}

export function applyPoolReview(store: Store, reviewedAt: string): Store {
  const removed = [...(store.removedQuestions || [])];
  const questions = store.questions.flatMap(q => {
    const review = reviewQuestion(q);
    if (!review) return [q];
    if (review.decision === "remove") {
      removed.push({ question: structuredClone(q), reason: review.reason, removedAt: reviewedAt });
      return [];
    }
    return [{ ...q, ...(review.decision === "retain" ? {
      skillIds: review.skillIds,
      questionType: review.questionType,
      expectedAnswerFormat: questionTypeCatalog.find(t => t.id === review.questionType)!.expectedAnswerFormat,
    } : { approved: false }), pedagogicalReview: {
      status: review.decision === "retain" ? "reviewed" as const : "needs-revision" as const,
      reason: review.reason, reviewedAt,
    } }];
  });
  return { ...store, questions, removedQuestions: removed };
}

export function restoreRemovedQuestion(store: Store, id: string): Store {
  const entry = store.removedQuestions?.find(r => r.question.id === id);
  if (!entry || store.questions.some(q => q.id === id)) return store;
  return { ...store, questions: [...store.questions, { ...entry.question, approved: false,
    pedagogicalReview: { status: "needs-revision", reason: entry.reason, reviewedAt: entry.removedAt } }],
    removedQuestions: store.removedQuestions!.filter(r => r.question.id !== id) };
}
