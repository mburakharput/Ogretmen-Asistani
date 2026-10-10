import {test} from "node:test";
import assert from "node:assert/strict";
import rows from "./reviewed-question-pool-2026-10-10.json";
import {adaptQuestionPool,adaptReviewedQuestion,paperTaskEligible,taskBindings} from "./question-task-adaptation";
import {emptyStore,decodeStore,questionErrors,candidates,type Question} from "./model";
import {previewCandidates} from "./ExamBuilder";
const date="2026-10-10T15:00:00Z";
const originals:Question[]=rows.map((r,i)=>({id:String(i),grade:5,subject:"Türkçe",program:"2026",outcome:r.outcome,text:r.text,answer:r.answer,rubric:r.rubric,points:10,source:"İncelenen eski havuz",approved:false,sharedPassage:r.passage?{id:`text-${i}`,text:r.passage}:undefined,...(r.requiresMissingVisual?{layout:{kind:"standard" as const,prompt:r.text,entries:["Eski materyal"],imageLayout:"auto" as const}}:{})}));
test("68 inspected active questions receive actual same-outcome task bindings, complete replacement and reversible versions",()=>{
 const active=originals.filter(q=>rows[Number(q.id)].decision!=="remove"||rows[Number(q.id)].requiresMissingVisual);
 assert.equal(active.length,68);
 const store={...emptyStore(),questions:active};const result=adaptQuestionPool(store,date);
 assert.equal(result.questions.filter(q=>q.adaptation).length,67);
 assert.equal(result.removedQuestions?.length,1);
 for(const q of result.questions){assert.deepEqual(questionErrors(q),[]);assert.ok(q.name);assert.ok(q.taskTemplateIds?.length);assert.ok(taskBindings(q).every(t=>t?.template.outcomeCode===q.outcome));assert.equal(q.approved,false);assert.equal(q.outcome,q.adaptation!.previousQuestion.outcome);assert.equal(q.adaptation!.previousQuestion.text,active.find(old=>old.id===q.id)!.text);assert.match(q.rubric,/Toplam: 10 puan/);}
 assert.equal(decodeStore(JSON.stringify(result)).questions.length,67);
 assert.deepEqual(adaptQuestionPool(result,date),result);
 assert.equal(store.questions[0].taskTemplateIds,undefined);
});
test("changed teacher records, grades 6–8 and removed questions are not guessed or rewritten",()=>{
 const q=originals[0];assert.equal(adaptReviewedQuestion({...q,text:q.text+" Öğretmen değişikliği"},date),null);
 assert.equal(adaptReviewedQuestion({...q,grade:6},date),null);
 assert.equal(adaptReviewedQuestion(originals.find(q=>rows[Number(q.id)].decision==="remove"&&!rows[Number(q.id)].requiresMissingVisual)!,date),null);
});
test("process templates never enter ordinary written selection, including pending previews",()=>{
 const q=adaptReviewedQuestion(originals.find(q=>q.outcome==="T.Y.5.1")!,date)!;
 const s={id:"s",title:"s",source:"s",grade:5,subject:"Türkçe",program:"2026",requirements:[{outcome:q.outcome,count:1}]};
 assert.equal(paperTaskEligible(q),false);assert.deepEqual(candidates([{...q,approved:true}],s,q.outcome),[]);assert.deepEqual(previewCandidates([q],s,true),[]);
});
test("vocabulary uses real context operations and graph repairs include complete readable material",()=>{
 const vocabulary=adaptReviewedQuestion(originals.find(q=>q.outcome==="T.O.5.20")!,date)!;
 assert.equal(vocabulary.taskTemplateIds?.length,2);assert.match(vocabulary.text,/anlam yönünde/);
 const graph=adaptReviewedQuestion(originals.find(q=>q.outcome==="T.O.5.7"&&rows[Number(q.id)].requiresMissingVisual)!,date)!;
 assert.match(graph.sharedPassage?.text||"",/Her ■ iki kitabı/);assert.match(graph.answer,/Fark 4/);assert.equal(graph.layout,undefined);
});
test("invalid cross-outcome links and recursive prior snapshots are rejected",()=>{
 const q=adaptReviewedQuestion(originals[0],date)!;
 assert.throws(()=>decodeStore(JSON.stringify({...emptyStore(),questions:[{...q,taskTemplateIds:["task:wrong"]}]})));
 assert.throws(()=>decodeStore(JSON.stringify({...emptyStore(),questions:[{...q,adaptation:{...q.adaptation,previousQuestion:q}}]})));
});
test("adapted teacher edits and stored exams remain unchanged; connector rubrics follow actual requested expressions",()=>{
 const q=adaptReviewedQuestion(originals[0],date)!;
 assert.equal(adaptReviewedQuestion({...q,rubric:q.rubric+" Öğretmen ölçütü"},date),null);
 const store={...emptyStore(),questions:[originals[0]]};const result=adaptQuestionPool(store,date);
 assert.equal(result.exams,store.exams);assert.equal(result.scenarios,store.scenarios);
 const order=adaptReviewedQuestion(originals.find(q=>q.outcome==="T.Y.5.15"&&q.text.includes("önce, sonra, sonunda"))!,date)!;
 assert.match(order.rubric,/Sonra ifadesini/);assert.doesNotMatch(order.rubric,/Çünkü ifadesini/);
});
