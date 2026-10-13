import { officialGradeFiveOutcomes } from "./meb-2026-official-catalog";
import { resolveSkillsForOutcome, resolveTaskTemplatesForSkill, type ResolvedTaskTemplate } from "./grade5-question-skill-resolution";
import { responseFormats } from "./grade5-question-variety-catalog";
import type { Question } from "./model";

export const vocabularyOutcomes = ["T.O.5.5", "T.O.5.20", "T.Y.5.13"];
type GenerationSkill={id:string;outcomeCode:string;name:string;measurableBehavior:string;suitableTextFeatures:string[]};
// Catalogs are immutable during a page lifetime; a save must not rebuild them.
let generationSkillsCache:GenerationSkill[]|undefined;
let generationSkillIds:Set<string>|undefined;
const generationTaskCache=new Map<string,Map<string,ResolvedTaskTemplate>>();
export function taskComponents(skillId:string){
 return [...new Set(resolveTaskTemplatesForSkill(skillId).flatMap(t=>t.layer==="pilot"?t.template.sourceProcessComponentIds:t.template.processComponentIds))];
}
export function currentGenerationSkills():GenerationSkill[] {
  return generationSkillsCache ??= officialGradeFiveOutcomes.filter(o => o.assessmentContext === "written").flatMap(o =>
    resolveSkillsForOutcome(o.code).selectedSkills.map(s => ({
      id: s.id, outcomeCode: o.code, name: s.measurableBehavior, measurableBehavior: s.measurableBehavior,
      suitableTextFeatures: resolveTaskTemplatesForSkill(s.id).map(t => t.layer === "pilot" ? t.template.material.specification : t.template.material.requirement),
    })));
}
export function generationTask(skillId: string, taskId: string) {
  generationSkillIds ??= new Set(currentGenerationSkills().map(s=>s.id));
  if (!generationSkillIds.has(skillId)) throw Error("Güncel alt beceri bulunamadı.");
  let tasks=generationTaskCache.get(skillId);
  if(!tasks){tasks=new Map(resolveTaskTemplatesForSkill(skillId).map(task=>[task.template.id,task]));generationTaskCache.set(skillId,tasks);}
  const task = tasks.get(taskId);
  if (!task) throw Error("Kurgu seçilen alt beceriye ait değil.");
  return task;
}
export function taskFormats(skillId: string, taskId: string) {
  const task = generationTask(skillId, taskId);
  return responseFormats.filter(f => task.template.responseFormatIds.includes(f.id));
}
export function questionCoverage(questions: Question[]) {
  return officialGradeFiveOutcomes.map(outcome => {
    const skills = resolveSkillsForOutcome(outcome.code).selectedSkills.map(skill => {
      const tasks = resolveTaskTemplatesForSkill(skill.id).map(({template}) => {
        const matches = questions.filter(q => q.grade === 5 && q.subject === "Türkçe" && q.outcome === outcome.code && q.skillIds?.includes(skill.id) && q.taskTemplateIds?.includes(template.id) && q.pedagogicalReview?.status !== "needs-revision");
        // Exact duplicate content is not counted as another example, even with a new ID.
        const unique = new Map<string,Question>();for(const q of matches){const key=JSON.stringify([q.text.trim(),q.sharedPassage?.text?.trim()||"",q.images?.map(i=>i.src)||[]]);if(!unique.has(key)||q.approved)unique.set(key,q);}
        return { id: template.id, title: template.description, count: unique.size, approved: [...unique.values()].filter(q => q.approved).length, paper: template.ordinaryPaperQuestionEligible };
      });
      return {id:skill.id, title:skill.measurableBehavior, components:taskComponents(skill.id), tasks};
    });
    const boundIds = new Set(questions.filter(q => q.grade === 5 && q.subject === "Türkçe" && q.outcome === outcome.code && skills.some(s => q.skillIds?.includes(s.id) && s.tasks.some(t=>q.taskTemplateIds?.includes(t.id)))).map(q=>q.id));
    const count = new Set(questions.filter(q=>boundIds.has(q.id)&&q.pedagogicalReview?.status!=="needs-revision").map(q=>JSON.stringify([q.text.trim(),q.sharedPassage?.text?.trim()||"",q.images?.map(i=>i.src)||[]]))).size;
    return {outcome, skills, count, unbound: questions.filter(q=>q.grade===5&&q.subject==="Türkçe"&&q.outcome===outcome.code&&!boundIds.has(q.id)).length};
  });
}
