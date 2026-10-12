import assert from 'node:assert/strict';
import {test} from 'node:test';
import {generateReviewedReadingQuestion,validateSuitability,validateGenerationReview,reviewChecks} from './reading-generation-pipeline';
import {readingBlueprints,reviewedReadingCoverage,reviewedReadingSkills} from './reviewed-reading-catalog';
import {preparedReadingTexts} from './prepared-reading-texts';
import {readingQuestionOptions} from './reading-question-options';
import {currentGenerationSkills,generationTask} from './current-question-generation';
import {resolveTaskTemplatesForOutcome} from './grade5-question-skill-resolution';
import {paperTaskEligible} from './question-task-adaptation';
import type {Question} from './model';
const passage=preparedReadingTexts.find(p=>p.title==='Karınca ile Güvercin')!;
const quote='Suyun akıntısına kapılınca boğulma tehlikesiyle karşılaştı.';
const skillId='reviewed-reading-skill:T.O.5.13/b',taskId='reviewed-reading:T.O.5.13:b:1';
const draft={skillId,taskTemplateId:taskId,supported:true,reason:'',questionType:'short-open',prompt:'Irmağın akıntısı, karıncanın yaşadığı tehlikeyi nasıl oluşturmuştur?',answer:'Akıntıya kapıldığı için boğulma tehlikesi yaşamıştır.',criteria:['Akıntıya kapılma ile tehlike arasındaki bağı açıklama'],evidence:quote};
const checks=Object.fromEntries(reviewChecks.map(key=>[key,true]));
test('245 unique reviewed records, five per component, no old reading generation fallback',()=>{
 assert.equal(readingBlueprints.length,245);assert.equal(new Set(readingBlueprints.map(r=>r.id)).size,245);
 for(const skill of reviewedReadingSkills)assert.equal(skill.taskIds.length,5);
 assert.equal(resolveTaskTemplatesForOutcome('T.O.5.2').length,0);
 assert.ok(currentGenerationSkills().filter(s=>s.outcomeCode.startsWith('T.O.5.')).every(s=>s.id.startsWith('reviewed-reading-skill:')));
 assert.throws(()=>generationTask('pilot:T.O.5.13:story-relations','anything'));
});
test('absent passage tags do not hide candidates; extra materials are excluded',()=>{
 const options=readingQuestionOptions({...passage,preparationNotes:undefined});
 assert.ok(options.some(o=>o.task.template.id===taskId));
 assert.ok(options.every(o=>o.task.template.material.kind==='reviewed-single-text'));
 assert.ok(!options.some(o=>['T.O.5.22','T.O.5.7'].includes(o.task.template.outcomeCode)));
});
test('unsuitable text stops after one model call',async()=>{
 let calls=0;const result=await generateReviewedReadingQuestion({passage,skillId,taskId,questionType:'short-open',model:async()=>{calls++;return {supported:false,reason:'Yer özelliği ile olay ilişkisi yok.'};}});
 assert.equal(calls,1);assert.equal(result.supported,false);assert.equal(result.prompt,'');
});
test('fabricated grounding and negative or incomplete checks fail closed',()=>{
 assert.throws(()=>validateSuitability({supported:true,reason:'Var',relation:'İlişki',evidence:['Metinde olmayan bir ifade.']},passage));
 assert.throws(()=>validateGenerationReview({checks:{...checks,textGrounding:false},reason:'Cevapta olmayan olay var',evidence:[quote]},passage));
 assert.throws(()=>validateGenerationReview({checks:{targetBehavior:true},reason:'Eksik kontrol',evidence:[quote]},passage));
});
test('three stages return grounded draft but never teacher approval',async()=>{
 const replies=[{supported:true,reason:'Akıntı tehlikeyi oluşturuyor.',relation:'Akıntıya kapılma–boğulma tehlikesi',evidence:[quote]},draft,{checks,reason:'Soru ilişkiyi ölçüyor, cevap ve ölçüt metne uygun.',evidence:[quote]}];
 const prompts:string[]=[];
 const result=await generateReviewedReadingQuestion({passage,skillId,taskId,questionType:'short-open',model:async prompt=>{prompts.push(prompt);return replies.shift();}});
 assert.equal(prompts.length,3);assert.match(prompts[0],/soru üretme/);assert.match(prompts[2],/doğru varsaymadan/);
 assert.equal(result.generationReview?.status,'automated-checks-passed');assert.equal((result as unknown as {approved?:boolean}).approved,undefined);
});
test('negative semantic review rejects structurally valid question',async()=>{
 const replies=[{supported:true,reason:'Var',relation:'Yer–olay',evidence:[quote]},draft,{checks:{...checks,rubricAlignment:false},reason:'Sorulmayan davranış puanlanıyor',evidence:[quote]}];
 await assert.rejects(()=>generateReviewedReadingQuestion({passage,skillId,taskId,questionType:'short-open',model:async()=>replies.shift()}),/içerik kontrolünden geçmedi/);
});
test('conditional and process tasks never call model',async()=>{
 for(const task of ['reviewed-reading:T.O.5.22:b:1','reviewed-reading:T.O.5.17:a:5']){
  const record=readingBlueprints.find(r=>r.id===task)!;let calls=0;
  const result=await generateReviewedReadingQuestion({passage,skillId:`reviewed-reading-skill:${record.componentId}`,taskId:task,questionType:'short-open',model:async()=>{calls++;return {};}});
  assert.equal(calls,0);assert.equal(result.supported,false);
 }
});
test('coverage separates approvals, excludes old questions and deduplicates repeats',()=>{
 const q={approved:false,text:'Soru',sharedPassage:{text:passage.text},taskTemplateIds:[taskId]};
 let row=reviewedReadingCoverage([q,{...q}]).find(r=>r.componentId==='T.O.5.13/b')!;
 assert.equal(row.drafts,1);assert.equal(row.approved,0);
 row=reviewedReadingCoverage([{...q,approved:true},{...q,taskTemplateIds:['old-task']}]).find(r=>r.componentId==='T.O.5.13/b')!;
 assert.equal(row.approved,1);assert.equal(row.approvedBlueprints,1);
 assert.equal(paperTaskEligible({grade:5,outcome:'T.O.5.13',taskTemplateIds:['old-task']} as Question),false);
});
