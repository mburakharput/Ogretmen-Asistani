import type { Question, Store } from "./model";
import { resolveSkillsForOutcome, resolveTaskTemplatesForSkill } from "./grade5-question-skill-resolution";

export function hasCurrentQuestionBinding(question: Question) {
  return resolveSkillsForOutcome(question.outcome).selectedSkills.some(skill =>
    question.skillIds?.includes(skill.id) && resolveTaskTemplatesForSkill(skill.id).some(task =>
      question.taskTemplateIds?.includes(task.template.id)));
}

export function retainCurrentQuestionPool(store: Store): Store {
  const removed = store.questions.filter(question => !hasCurrentQuestionBinding(question));
  if (!removed.length) return store;
  const removedAt = new Date().toISOString();
  return {
    ...store,
    questions: store.questions.filter(hasCurrentQuestionBinding),
    removedQuestions: [...(store.removedQuestions || []), ...removed.map(question => ({
      question,
      reason: "Güncel çıktı, alt beceri ve kurgu eşleşmesi bulunmadığı için aktif havuzdan çıkarıldı.",
      removedAt,
    }))],
  };
}
