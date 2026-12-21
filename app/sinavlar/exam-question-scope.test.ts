import {test} from "node:test";
import assert from "node:assert/strict";
import {currentGenerationSkills,taskComponents,taskFormats} from "./current-question-generation";
import {resolveTaskTemplatesForSkill} from "./grade5-question-skill-resolution";
import {questionTypeCatalog} from "./outcome-skill-catalog";
import {randomQuestionScope,scopeRowValid,readQuestionScope,questionMatchesScope,type QuestionScopeRow} from "./exam-question-scope";
import type {Question} from "./model";
test("exam scope enforces exact component, skill, task and response type",()=>{
 const skill=currentGenerationSkills().find(s=>taskComponents(s.id).length&&resolveTaskTemplatesForSkill(s.id).some(t=>t.template.ordinaryPaperQuestionEligible))!;
 const task=resolveTaskTemplatesForSkill(skill.id).find(t=>t.template.ordinaryPaperQuestionEligible)!;
 const component=(task.layer==="pilot"?task.template.sourceProcessComponentIds:task.template.processComponentIds)[0];
 const format=taskFormats(skill.id,task.template.id)[0];
 const row:QuestionScopeRow={outcome:skill.outcomeCode,componentId:component,skillId:skill.id,taskId:task.template.id,questionType:format.id,answerType:questionTypeCatalog.find(t=>t.id===format.id)!.expectedAnswerFormat};
 assert.equal(scopeRowValid(row),true);
 assert.deepEqual(readQuestionScope(JSON.stringify([row]),[row.outcome]),[row]);
 assert.deepEqual(readQuestionScope(JSON.stringify([row,row]),[row.outcome]),[]);
 assert.deepEqual(readQuestionScope(JSON.stringify([{...row,componentId:"foreign"}]),[row.outcome]),[]);
 assert.deepEqual(readQuestionScope("broken",[row.outcome]),[]);
 const q={outcome:row.outcome,skillIds:[row.skillId],taskTemplateIds:[row.taskId],questionType:row.questionType,expectedAnswerFormat:row.answerType} as Question;
 assert.equal(questionMatchesScope(q,[row]),true);
 for(const patch of [{outcome:"other"},{skillIds:[]},{taskTemplateIds:[]},{questionType:"other"},{expectedAnswerFormat:"other"}])assert.equal(questionMatchesScope({...q,...patch},[row]),false);
});

test("random scope selects only eligible tasks with compatible component and response formats",()=>{
 for(const code of ["T.O.5.6","T.O.5.20","T.Y.5.13","T.Y.5.16"]){
  for(const value of [0,.25,.75,.999]){
   const row=randomQuestionScope(code,()=>value);
   assert.ok(row,code);
   assert.equal(scopeRowValid(row),true);
   assert.ok(row.questionType&&row.answerType);
  }
 }
 assert.equal(randomQuestionScope("unknown"),null);
});

test("additional-material reading outcome cannot be assigned an ordinary paper question scope",()=>{
 // T.O.5.7 requires additional materials, so automatic single-text selection must fail closed.
 const skills=currentGenerationSkills().filter(s=>s.outcomeCode==="T.O.5.7");
 assert.ok(skills.length>0,"Reviewed catalog must retain T.O.5.7 skills");
 const tasks=skills.flatMap(s=>resolveTaskTemplatesForSkill(s.id));
 assert.ok(tasks.length>0,"Reviewed catalog must retain T.O.5.7 task drafts");
 assert.ok(tasks.every(t=>t.template.ordinaryPaperQuestionEligible===false));
 for(const value of [0,.25,.75,.999]){
  assert.equal(randomQuestionScope("T.O.5.7",()=>value),null);
 }
});
