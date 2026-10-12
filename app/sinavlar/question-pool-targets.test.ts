import {test} from 'node:test';
import assert from 'node:assert/strict';
import {detailedQuestionCoverage,minimumQuestionsPerScope} from './question-pool-targets';
import {firstScopeBatch,firstScopeBatchInfo} from './first-scope-batch';
import {questionErrors} from './model';
import {questionMatchesScope,scopeRowValid} from './exam-question-scope';
test('first group has ten unique evidence-based draft questions matching one complete scope',()=>{
 const questions=firstScopeBatch('2026–2027');assert.equal(questions.length,10);assert.equal(new Set(questions.map(q=>q.sharedPassage?.text)).size,10);assert.equal(new Set(questions.map(q=>q.text)).size,10);
 const scope={outcome:firstScopeBatchInfo.outcome,componentId:firstScopeBatchInfo.component,skillId:firstScopeBatchInfo.skill,taskId:firstScopeBatchInfo.task,questionType:firstScopeBatchInfo.type,answerType:questions[0].expectedAnswerFormat!};
 assert.ok(scopeRowValid(scope));
 for(const q of questions){assert.deepEqual(questionErrors(q),[]);assert.equal(q.approved,false);assert.ok(questionMatchesScope(q,[scope]));assert.ok(q.answer.includes('cümle'));assert.ok(q.rubric.includes('5 puan'));}
});
test('target requires approved distinct questions in the same year and exact answer type',()=>{
 const questions=firstScopeBatch('2026–2027');
 const find=(items:typeof questions)=>detailedQuestionCoverage(items,'2026–2027').find(r=>r.outcome.code===firstScopeBatchInfo.outcome)!.scopes.find(s=>s.componentId===firstScopeBatchInfo.component&&s.taskId===firstScopeBatchInfo.task&&s.questionType===firstScopeBatchInfo.type)!;
 assert.equal(find(questions).count,10);assert.equal(find(questions).approved,0);assert.equal(find(questions).missing,minimumQuestionsPerScope);
 const approved=questions.map(q=>({...q,approved:true}));assert.equal(find(approved).missing,0);
 assert.equal(find([...approved,{...approved[0],id:'duplicate'}]).approved,10);
 assert.equal(find(approved.map(q=>({...q,expectedAnswerFormat:'Başka cevap türü'}))).count,0);
 assert.equal(find(firstScopeBatch('2025–2026')).count,0);
});
