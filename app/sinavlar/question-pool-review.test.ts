import {test} from "node:test";
import assert from "node:assert/strict";
import reviewed from "./reviewed-question-pool-2026-10-10.json";
import {applyPoolReview,reviewQuestion,restoreRemovedQuestion} from "./question-pool-review";
import {candidates,decodeStore,emptyStore,type Question} from "./model";
import {previewCandidates} from "./ExamBuilder";
const date="2026-10-10T16:00:00Z";
function fixture(index:number):Question {const r=reviewed[index];return {id:'review-'+index,grade:5,subject:'Türkçe',program:'2026-2027',outcome:r.outcome,text:r.text,answer:r.answer,rubric:r.rubric,points:10,source:'İncelenen kayıt',approved:false,...(r.passage?{sharedPassage:{id:'passage-'+index,text:r.passage}}:{})};}
test('all retained classifications refer to actual current skills and types',()=>{
 for(let i=0;i<reviewed.length;i++) assert.equal(reviewQuestion(fixture(i))?.decision,reviewed[i].decision);
});
test('modified answer, changed passage and other grades are not silently processed',()=>{
 const q=fixture(0);assert.equal(reviewQuestion({...q,answer:q.answer+' Yeni cevap'}),null);assert.equal(reviewQuestion({...q,grade:6}),null);
 const withPassage=fixture(reviewed.findIndex(r=>!!r.passage));assert.equal(reviewQuestion({...withPassage,sharedPassage:{id:'new',text:'Başka metin'}}),null);
});
test('a graph question with supplied material is held for review rather than removed',()=>{
 const q=fixture(reviewed.findIndex(r=>r.requiresMissingVisual));assert.equal(reviewQuestion({...q,layout:{kind:'standard',prompt:'',entries:['A:4 B:6 C:3'],imageLayout:'auto'}})?.decision,'repair');
});
test('removal preserves original records and history; restore remains excluded from exams',()=>{
 const questions=reviewed.map((_,i)=>fixture(i));const original={...emptyStore(),questions};
 const next=applyPoolReview(original,date);
 assert.equal(next.questions.length,65);assert.equal(next.removedQuestions?.length,24);assert.deepEqual(original.questions,questions);assert.strictEqual(next.exams,original.exams);
 assert.equal(next.questions.filter(q=>q.pedagogicalReview?.status==='reviewed').length,63);
 assert.equal(next.questions.filter(q=>q.pedagogicalReview?.status==='needs-revision').length,2);
 assert(next.questions.every(q=>!q.approved));assert.doesNotThrow(()=>decodeStore(JSON.stringify(next)));
 const again=applyPoolReview(next,date);assert.equal(again.removedQuestions?.length,24);
 const restored=restoreRemovedQuestion(next,next.removedQuestions![0].question.id);const q=restored.questions.at(-1)!;
 assert.equal(q.approved,false);assert.equal(q.pedagogicalReview?.status,'needs-revision');assert.equal(restored.removedQuestions?.length,23);
 const scenario={id:'s',title:'s',source:'s',subject:'Türkçe',grade:5,program:q.program,requirements:[{outcome:q.outcome,count:1}]};
 assert.equal(candidates([{...q,approved:true}],scenario,q.outcome).length,0);assert.equal(previewCandidates([q],scenario,true).length,0);
});
test('malformed archive and active/archive overlaps are rejected',()=>{
 const q=fixture(0);assert.throws(()=>decodeStore(JSON.stringify({...emptyStore(),questions:[q],removedQuestions:[{question:q,reason:'neden',removedAt:date}]})));
 assert.throws(()=>decodeStore(JSON.stringify({...emptyStore(),removedQuestions:[{question:q,reason:'neden',removedAt:'invalid'}]})));
});
