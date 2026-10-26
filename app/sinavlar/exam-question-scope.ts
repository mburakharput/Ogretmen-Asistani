import {resolveSkillsForOutcome,resolveTaskTemplatesForSkill} from "./grade5-question-skill-resolution";
import {officialGradeFiveOutcomes} from "./meb-2026-official-catalog";
import {taskFormats} from "./current-question-generation";
import {questionTypeCatalog} from "./outcome-skill-catalog";
import {taskComponents} from "./current-question-generation";
import type {Question} from "./model";
import {hasProcessReadingPacket} from './reading-process-questions';
import {hasVisualQuestions} from './reviewed-visual-questions';
import {paperTaskEligible} from './question-task-adaptation';
export type QuestionScopeRow={outcome:string;componentId:string;skillId:string;taskId:string;questionType:string;answerType:string};
export function scopeRowValid(row:QuestionScopeRow){
 if(!resolveSkillsForOutcome(row.outcome).selectedSkills.some(s=>s.id===row.skillId))return false;
 const task=resolveTaskTemplatesForSkill(row.skillId).find(t=>t.template.id===row.taskId);
 const components=task?(task.layer==="pilot"?task.template.sourceProcessComponentIds:task.template.processComponentIds):[];
 const outcomeLevel=officialGradeFiveOutcomes.find(o=>o.code===row.outcome)?.processComponents.length===0&&row.componentId==="outcome:"+row.outcome&&components.length===0;
 return !!task&&taskFormats(row.skillId,row.taskId).some(f=>f.id===row.questionType)&&questionTypeCatalog.some(t=>t.id===row.questionType&&t.expectedAnswerFormat===row.answerType)&&(task.template.ordinaryPaperQuestionEligible||(row.questionType==='short-open'&&(hasVisualQuestions(row.taskId)||hasProcessReadingPacket(row.taskId))))&&(outcomeLevel||(taskComponents(row.skillId).includes(row.componentId)&&components.includes(row.componentId)));
}
export function readQuestionScope(raw:string|null,outcomes:string[]):QuestionScopeRow[]{
 try{const rows=JSON.parse(raw||"null");if(!Array.isArray(rows)||rows.length!==outcomes.length||rows.length>80||new Set(rows.map(r=>r?.outcome)).size!==rows.length||rows.some(r=>!r||typeof r.outcome!=="string"||!outcomes.includes(r.outcome)||!scopeRowValid(r)))return [];return rows;}catch{return [];}
}
export function questionMatchesScope(q:Question,scope:QuestionScopeRow[]){return paperTaskEligible(q)&&scope.some(r=>r.outcome===q.outcome&&q.questionType===r.questionType&&q.expectedAnswerFormat===r.answerType&&q.skillIds?.includes(r.skillId)&&q.taskTemplateIds?.includes(r.taskId)&&scopeRowValid(r));}
export function randomQuestionScope(outcome:string,random= Math.random):QuestionScopeRow|null{
 const official=officialGradeFiveOutcomes.find(o=>o.code===outcome);
 const choices=resolveSkillsForOutcome(outcome).selectedSkills.flatMap(skill=>resolveTaskTemplatesForSkill(skill.id).filter(t=>t.template.ordinaryPaperQuestionEligible||hasVisualQuestions(t.template.id)||hasProcessReadingPacket(t.template.id)).flatMap(task=>{
  const components=task.layer==="pilot"?task.template.sourceProcessComponentIds:task.template.processComponentIds;
  const ids=components.length?components:official?.processComponents.length===0?["outcome:"+outcome]:[];
  return ids.flatMap(componentId=>taskFormats(skill.id,task.template.id).flatMap(format=>{
   const answerType=questionTypeCatalog.find(t=>t.id===format.id)?.expectedAnswerFormat;
   return answerType?[{outcome,componentId,skillId:skill.id,taskId:task.template.id,questionType:format.id,answerType}]:[];
  }));
 })).filter(scopeRowValid);
 if(!choices.length)return null;
 return choices[Math.min(choices.length-1,Math.max(0,Math.floor(random()*choices.length)))];
}
