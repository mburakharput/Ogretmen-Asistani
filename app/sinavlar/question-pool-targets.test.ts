import {test} from 'node:test';
import assert from 'node:assert/strict';
import {detailedQuestionCoverage,minimumQuestionsPerScope} from './question-pool-targets';
import {firstScopeBatch,firstScopeBatchInfo} from './first-scope-batch';
import {questionErrors} from './model';
import {questionMatchesScope,scopeRowValid} from './exam-question-scope';
test('first group has ten unique evidence-based draft questions matching one complete scope',()=>{
 const questions=firstScopeBatch('2026–2027');assert.equal(questions.length,10);assert.equal(new Set(questions.map(q=>q.sharedPassage?.text)).size,10);assert.equal(new Set(questions.map(q=>q.text)).size,10);
 const scope={outcome:firstScopeBatchInfo.outcome,componentId:firstScopeBatchInfo.component,skillId:firstScopeBatchInfo.skill,taskId:firstScopeBatchInfo.task,questionType:firstScopeBatchInfo.type,answerType:questions[0].expectedAnswerFormat!};
 assert.equal(scopeRowValid(scope),false,"historical scope must not be selectable as a new reviewed task");
 for(const q of questions){assert.deepEqual(questionErrors(q),[]);assert.equal(q.approved,false);assert.equal(questionMatchesScope(q,[scope]),false);assert.ok(q.answer.includes('cümle'));assert.ok(q.rubric.includes('5 puan'));}
});
test('coverage counts only approved, distinct and currently bound reviewed-reading questions',()=>{
 const previous=firstScopeBatch('2026–2027');
 const oldCoverage=detailedQuestionCoverage(previous,'2026–2027').find(row=>row.outcome.code===firstScopeBatchInfo.outcome)!;
 assert.ok(oldCoverage.scopes.length>0);
 assert.ok(oldCoverage.scopes.every(scope=>scope.count===0 && scope.approved===0),"historical tasks must not silently become reviewed tasks");
 const scope=oldCoverage.scopes.find(row=>row.paper)!;
 assert.ok(scope,"a currently eligible paper task must exist");
 const current={...previous[0],skillIds:[scope.skillId],taskTemplateIds:[scope.taskId],questionType:scope.questionType,expectedAnswerFormat:scope.answerType};
 assert.deepEqual(questionErrors(current),[]);
 const find=(items:typeof previous)=>detailedQuestionCoverage(items,'2026–2027').find(row=>row.outcome.code===firstScopeBatchInfo.outcome)!.scopes.find(row=>row.id===scope.id)!;
 assert.equal(find([current]).count,1);
 assert.equal(find([current]).approved,0);
 assert.equal(find([{...current,approved:true}]).approved,1);
 assert.equal(find([{...current,approved:true},{...current,id:'duplicate',approved:true}]).approved,1);
 assert.equal(find([{...current,approved:true,expectedAnswerFormat:'Başka cevap türü'}]).count,0);
 assert.equal(find([{...current,approved:true,program:'2025–2026'}]).count,0);
});
