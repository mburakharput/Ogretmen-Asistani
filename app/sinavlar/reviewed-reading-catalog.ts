import data from './reviewed-reading-blueprints.json';
import { officialGradeFiveOutcomes } from './meb-2026-official-catalog';
import type { PilotSkill, PilotTaskDraft } from './grade5-question-variety-pilot';
export const readingBlueprintVersion = data.version;
export const readingBlueprints = data.records;
export function readingBlueprint(id: string) { return readingBlueprints.find(r => r.id === id); }
export const reviewedReadingSkills: PilotSkill[] = officialGradeFiveOutcomes.filter(o => o.code.startsWith('T.O.5.') && o.code !== 'T.O.5.2').flatMap(o => o.processComponents.map(c => ({
  id: `reviewed-reading-skill:${c.id}`, outcomeCode: o.code, sourceProcessComponentIds: [c.id], assessmentAnchor: 'process-component' as const,
  measurableBehavior: c.text, assessedScope: c.text, legacySkillIds: [], priorVarietySkillIds: [],
  taskIds: readingBlueprints.filter(r => r.componentId === c.id).map(r => r.id),
})));
export const reviewedReadingTasks: PilotTaskDraft[] = readingBlueprints.map(r => {
  const behavior = reviewedReadingSkills.find(s => s.sourceProcessComponentIds.includes(r.componentId))!.measurableBehavior;
  const eligible = r.materialMode === 'single-text' && r.status !== 'conditional';
  return {
    id:r.id,outcomeCode:r.outcomeCode,pilotSkillId:`reviewed-reading-skill:${r.componentId}`,sourceProcessComponentIds:[r.componentId],
    templateStatus:'generator-template',templateSlots:['{metin}','{metindekiDayanak}'],description:r.title,
    material:{kind:eligible?'reviewed-single-text':'reviewed-additional-material',specification:r.guidance},
    mentalOperation:behavior,instructionTemplate:r.guidance,expectedStudentBehavior:behavior,evaluationEvidence:['Gerçek metindeki ilgili dayanak ve hedef davranışı gösteren cevap'],
    scoringCriteria:[{criterion:behavior,weight:100}],suitableExamTypes:['written'],evaluationEnvironment:eligible?'written-task':'process-observation',
    scoringApproach:'answer-key-and-evidence',responseFormatIds:['short-open'],
    responseVariants:[{responseFormatId:'short-open',instruction:'Hedef davranışı gösteren kısa cevap veya gerektiğinde kısa alt sorular; sabit kelime/cümle sayısı yoktur.',expectedAnswer:behavior,scoringApproach:'answer-key-and-evidence',scoringCriteria:[{criterion:behavior,weight:100}],answerArea:{kind:'short-text',fields:[{id:'answer',label:'Cevap',required:true}],interaction:'text-entry'}}],
    requiresMultipleApplications:r.outcomeCode==='T.O.5.22',ordinaryPaperQuestionEligible:eligible,
  };
});

export function reviewedReadingCoverage(questions: Array<{approved:boolean; taskTemplateIds?:string[]; text:string; sharedPassage?:{text:string}; pedagogicalReview?:{status:string}}>) {
  return reviewedReadingSkills.map(skill => {
    const records = readingBlueprints.filter(r => skill.taskIds.includes(r.id));
    const candidates = questions.filter(q => q.taskTemplateIds?.some(id => skill.taskIds.includes(id)) && q.pedagogicalReview?.status !== 'needs-revision');
    const distinct = (pool: typeof candidates) => new Set(pool.map(q => JSON.stringify([q.sharedPassage?.text?.trim(),q.text.trim()]))).size;
    return {componentId:skill.sourceProcessComponentIds[0],behavior:skill.measurableBehavior,blueprints:records.length,
      available:records.filter(r=>r.materialMode==='single-text'&&r.status!=='conditional').length,
      approved:distinct(candidates.filter(q=>q.approved)),drafts:distinct(candidates.filter(q=>!q.approved)),
      approvedBlueprints:new Set(candidates.filter(q=>q.approved).flatMap(q=>q.taskTemplateIds||[]).filter(id=>skill.taskIds.includes(id))).size};
  });
}
