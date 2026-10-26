import {approvedBlueprints,approvedBlueprint,approvedBlueprintVersion,approvedGenreSupported,approvedFormatInstructions,approvedLiteracySkills,approvedLiteracyTasks} from './approved-literacy-catalog';
export const readingBlueprintVersion=approvedBlueprintVersion;
export const readingBlueprints=approvedBlueprints.filter(r=>r.outcomeCode.startsWith('T.O.5.'));
export const readingBlueprint=approvedBlueprint;
export const blueprintSupportsGenre=approvedGenreSupported;
export function blueprintResponseFormats(id:string):string[]{return approvedBlueprint(id)?.responseFormatIds??[];}
export function blueprintFormatInstruction(id:string,format:string){return blueprintResponseFormats(id).includes(format)?approvedFormatInstructions[format]:undefined;}
export const reviewedReadingSkills=approvedLiteracySkills.filter(s=>s.outcomeCode.startsWith('T.O.5.'));
export const reviewedReadingTasks=approvedLiteracyTasks.filter(t=>t.outcomeCode.startsWith('T.O.5.'));
export function reviewedLiteracyCoverage(questions:Array<{approved:boolean;taskTemplateIds?:string[];text:string;sharedPassage?:{text:string};pedagogicalReview?:{status:string}}>){
 return approvedLiteracySkills.map(skill=>{
  const records=approvedBlueprints.filter(r=>skill.taskIds.includes(r.id));
  const candidates=questions.filter(q=>q.taskTemplateIds?.some(id=>skill.taskIds.includes(id))&&q.pedagogicalReview?.status!=='needs-revision');
  const distinct=(pool:typeof candidates)=>new Set(pool.map(q=>JSON.stringify([q.sharedPassage?.text?.trim(),q.text.trim()]))).size;
  return {componentId:skill.sourceProcessComponentIds[0]??'outcome:'+skill.outcomeCode,behavior:skill.measurableBehavior,blueprints:records.length,available:records.filter(r=>r.ordinaryPaperQuestionEligible).length,
   approved:distinct(candidates.filter(q=>q.approved)),drafts:distinct(candidates.filter(q=>!q.approved)),approvedBlueprints:new Set(candidates.filter(q=>q.approved).flatMap(q=>q.taskTemplateIds??[]).filter(id=>skill.taskIds.includes(id))).size};
 });
}
export function reviewedReadingCoverage(questions:Parameters<typeof reviewedLiteracyCoverage>[0]){
 return reviewedLiteracyCoverage(questions).filter(row=>row.componentId.startsWith('T.O.5.')||row.componentId.startsWith('outcome:T.O.5.'));
}
