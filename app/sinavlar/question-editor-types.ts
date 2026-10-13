import type { Question } from "./model";
import { resolveSkillsForOutcome, resolveTaskTemplatesForSkill } from "./grade5-question-skill-resolution";
import { questionTypeCatalog } from "./outcome-skill-catalog";

export function questionEditorTypes(question: Question) {
  if (!question.taskTemplateIds?.length) return [];
  const skills = resolveSkillsForOutcome(question.outcome.trim()).selectedSkills
    .filter(skill => question.skillIds?.includes(skill.id));
  const formats = new Set(skills.flatMap(skill => resolveTaskTemplatesForSkill(skill.id)
    .filter(task => question.taskTemplateIds?.includes(task.template.id))
    .flatMap(task => task.template.responseFormatIds)));
  return questionTypeCatalog.filter(type => formats.has(type.id));
}
