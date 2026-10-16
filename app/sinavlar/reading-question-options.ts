import type {ReadingText} from "./reading-bank";
import {officialGradeFiveOutcomes} from "./meb-2026-official-catalog";
import {textSkills,generationTypes,unavailableReason} from "./text-skill-generation";
import {resolveTaskTemplatesForSkill} from "./grade5-question-skill-resolution";
import {isSurfaceMeaningTask,surfaceMeaningReview} from './surface-meaning-review';
import {isProcessReadingTask,processReadingReview} from './reading-process-questions';

// These materials can be taken from a single stored passage. Other templates
// require additional sources, student products, cards, or process evidence.
const singlePassageMaterials=new Set(["metin-veya-görsel-kaynak","bilinmeyen-sözcüklü-kısa-paragraf","bilinmeyen-sözcüklü-üç-cümlelik-bölüm"]);
export function readingQuestionOptions(passage:ReadingText){
 const candidates=new Set(passage.preparationNotes?.candidates.map(c=>c.component)||[]);
 const surface=surfaceMeaningReview(passage).entry;
 const process=processReadingReview(passage).entry;
 return textSkills(passage.grade).flatMap(skill=>resolveTaskTemplatesForSkill(skill.id).flatMap(task=>{
  const ids=task.layer==="pilot"?task.template.sourceProcessComponentIds:task.template.processComponentIds;
  const outcome=officialGradeFiveOutcomes.find(o=>o.code===skill.outcomeCode);
  const components=ids.length?ids:outcome&&!outcome.processComponents.length?[outcome.code]:[];
  const reviewed=task.template.id.startsWith('reviewed-reading:');
  if(isProcessReadingTask(task.template.id)){
   if(!process?.records.some(r=>r.taskId===task.template.id&&r.drafts.length))return [];
   const formats=generationTypes(skill.id,task.template.id).filter(f=>f.id==='short-open');
   return formats.length?[{skill,task,components,formats}]:[];
  }
  const surfaceTask=isSurfaceMeaningTask(task.template.id);
  if(surfaceTask&&!surface?.records.some(r=>r.taskId===task.template.id&&r.status==='ready-draft'))return [];
  if(!components.length||(!reviewed&&!components.every(id=>candidates.has(id)))||!(reviewed?task.template.material.kind==='reviewed-single-text':singlePassageMaterials.has(task.template.material.kind))||unavailableReason(skill.id,passage,task.template.id))return [];
  if(task.template.material.kind.startsWith("bilinmeyen-sözcüklü")&&!passage.preparationNotes?.vocabulary.length)return [];
  const formats=generationTypes(skill.id,task.template.id).filter(format=>surfaceTask?format.id==='short-open':format.id!=="visual-annotation");
  return formats.length?[{skill,task,components,formats}]:[];
 }));
}
export function savedReadingPassage(passages:ReadingText[],id:unknown,text:unknown){
 const passage=passages.find(p=>p.id===id);
 if(!passage||passage.text!==text)throw Error("Metin kaydı değişmiş veya bulunamıyor. Metin havuzundan yeniden aç.");
 return passage;
}
