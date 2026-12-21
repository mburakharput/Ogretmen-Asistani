import assert from 'node:assert/strict';
import {test} from 'node:test';
import {generateReviewedReadingQuestion,validateSuitability,validateGenerationReview,validateTimeBehaviorPlan,reviewChecks} from './reading-generation-pipeline';
import {readingBlueprints,reviewedReadingCoverage,reviewedReadingSkills} from './reviewed-reading-catalog';
import {preparedReadingTexts} from './prepared-reading-texts';
import {readingQuestionOptions} from './reading-question-options';
import {currentGenerationSkills,generationTask} from './current-question-generation';
import {resolveTaskTemplatesForOutcome} from './grade5-question-skill-resolution';
import {paperTaskEligible} from './question-task-adaptation';
import type {Question} from './model';
import {readingExampleBasedPilotExamples,isReadingExampleBasedPilotTask} from './reading-example-pilot';
import {readingTeacherExamplePack} from './reading-teacher-examples';
const passage=preparedReadingTexts.find(p=>p.title==='Karınca ile Güvercin')!;
const quote='Suya kapılınca çırpınmaya başlamış.';
const skillId='reviewed-reading-skill:T.O.5.13/b',taskId='reviewed-reading:T.O.5.13:b:1';
const draft={skillId,taskTemplateId:taskId,supported:true,reason:'',questionType:'short-open',prompt:'Karıncanın suya kapılması onu nasıl etkilemiştir?',answer:'Suya kapıldığı için çırpınmaya başlamıştır.',criteria:['Suya kapılma ile çırpınma arasındaki bağı açıklama'],evidence:quote};
const nonPilotTaskId='reviewed-reading:T.O.5.13:a:1',nonPilotSkillId='reviewed-reading-skill:T.O.5.13/a';
const nonPilotDraft={...draft,skillId:nonPilotSkillId,taskTemplateId:nonPilotTaskId,prompt:'Öyküde hangi kişiler vardır?',answer:'Karınca ve güvercin.',criteria:['Öyküdeki kişileri belirtme']};
const checks=Object.fromEntries(reviewChecks.map(key=>[key,true]));
test('245 unique reviewed records, five per component, no old reading generation fallback',()=>{
 assert.equal(readingBlueprints.length,245);assert.equal(new Set(readingBlueprints.map(r=>r.id)).size,245);
 for(const skill of reviewedReadingSkills)assert.equal(skill.taskIds.length,5);
 assert.ok(resolveTaskTemplatesForOutcome('T.O.5.2').length>0);
 assert.ok(resolveTaskTemplatesForOutcome('T.O.5.2').every(item=>!item.template.ordinaryPaperQuestionEligible));
 assert.ok(currentGenerationSkills().filter(s=>s.outcomeCode.startsWith('T.O.5.')&&s.outcomeCode!=='T.O.5.2').every(s=>s.id.startsWith('reviewed-reading-skill:')));
 assert.throws(()=>generationTask('pilot:T.O.5.13:story-relations','anything'));
});
test('missing passage candidates block scope widening, and extra materials cannot be recommended',()=>{
 const options=readingQuestionOptions({...passage,preparationNotes:undefined});
 assert.deepEqual(options,[]);
 const candidates=readingQuestionOptions(passage);
 assert.ok(candidates.every(option=>option.components.every(id=>passage.preparationNotes?.candidates.some(candidate=>candidate.component===id))));
 assert.ok(candidates.every(option=>option.task.template.ordinaryPaperQuestionEligible&&option.task.template.material.kind==='reviewed-single-text'));
 assert.ok(!candidates.some(option=>['T.O.5.22','T.O.5.7'].includes(option.task.template.outcomeCode)));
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
test('non-pilot fast mode uses one generation call and never claims semantic review or teacher approval',async()=>{
 const replies=[nonPilotDraft];
 const prompts:string[]=[];
 const result=await generateReviewedReadingQuestion({passage,skillId:nonPilotSkillId,taskId:nonPilotTaskId,questionType:'short-open',model:async prompt=>{prompts.push(prompt);return replies.shift();}});
 assert.equal(prompts.length,1);assert.match(prompts[0],/Tek adımda/);
 assert.equal(result.generationReview?.status,'structural-checks-passed');assert.equal((result as unknown as {approved?:boolean}).approved,undefined);
});
test('negative semantic review rejects structurally valid non-pilot question',async()=>{
 const replies=[nonPilotDraft,{checks:{...checks,rubricAlignment:false},reason:'Sorulmayan davranış puanlanıyor',evidence:[quote]}];
 await assert.rejects(()=>generateReviewedReadingQuestion({passage,skillId:nonPilotSkillId,taskId:nonPilotTaskId,questionType:'short-open',detailedReview:true,model:async()=>replies.shift()}),/içerik kontrolünden geçmedi/);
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

test('five-scenario example pilot uses a validated plan, short-answer exemplar and separate review',async()=>{
 assert.equal(readingExampleBasedPilotExamples.length,5);
 assert.ok(readingExampleBasedPilotExamples.every(example=>example.responseFormat==='short-open'&&!('distractors' in example)));
 assert.ok(readingExampleBasedPilotExamples.every(example=>example.evidence.length>=8&&example.passageText.includes(example.evidence)));
 assert.ok(isReadingExampleBasedPilotTask(taskId));
 const replies=[
  {supported:true,reason:'Metinde ilişki açık.',relation:'Akıntı tehlikeye yol açıyor.',evidence:[quote]},
  draft,
  {checks:{...checks},reason:'Soru hedef ilişkiyi ölçüyor.',evidence:[quote]}
 ];
 const stages:string[]=[];const prompts:string[]=[];
 const result=await generateReviewedReadingQuestion({passage,skillId,taskId,questionType:'short-open',model:async(prompt,options)=>{stages.push(options?.stage||'generation');prompts.push(prompt);return replies.shift();}});
 assert.deepEqual(stages,['plan','generation','review']);
 assert.match(prompts[1],/ÖRNEK TEMELLİ KLASİK SORU ÖRNEĞİ/);
 assert.match(prompts[1],/Çeldirici veya seçenek üretme/);
 assert.equal(result.generationReview?.status,'automated-checks-passed');
});
test('example pilot stops before generation when the plan cannot ground the target relation',async()=>{
 const stages:string[]=[];
 const result=await generateReviewedReadingQuestion({passage,skillId,taskId,questionType:'short-open',model:async(_prompt,options)=>{stages.push(options?.stage||'generation');return {supported:false,reason:'Metinde hedef ilişki görünmüyor.',relation:'',evidence:[]};}});
 assert.deepEqual(stages,['plan']);
 assert.equal(result.supported,false);
});
test('time plan requires real temporal, behavioral and causal evidence before generation',async()=>{
 const timeTaskId='reviewed-reading:T.O.5.13:b:4';
 // The old false positive quoted a real chronology sentence but invented the causal time relation.
 const chronology='Bir süre sonra ağacın altına bir avcı gelmiş.';
 assert.throws(()=>validateTimeBehaviorPlan({supported:true,reason:'Var',relation:'Gece bekledi',evidence:[chronology],timeAffectsBehavior:true,timeConditionEvidence:'Gece bekledi.',behaviorEvidence:chronology,causalEvidence:chronology},passage),/kaynak metinde bulunamadı/);
 let calls=0;
 const result=await generateReviewedReadingQuestion({passage,skillId,taskId:timeTaskId,experimentalTimeBehaviorPilot:true,questionType:'short-open',model:async()=>{calls++;return {supported:true,reason:'Sadece sıralama var',relation:'Avcı sonra geldi',evidence:[chronology],timeAffectsBehavior:false,timeConditionEvidence:'',behaviorEvidence:'',causalEvidence:''};}});
 assert.equal(calls,1);assert.equal(result.supported,false);
});
test('a supported time link is preserved through generation and review',async()=>{
 const text='Gündüz kum çok sıcak olduğu için Deniz yürüyüşünü akşam serinliğine bıraktı. Akşam kum soğuyunca kıyıya indi.';
 const timed={...passage,text,title:'Akşam Yürüyüşü'};
 const causal='Gündüz kum çok sıcak olduğu için Deniz yürüyüşünü akşam serinliğine bıraktı.';
 const timeTaskId='reviewed-reading:T.O.5.13:b:4';
 const replies=[{supported:true,reason:'Gündüz sıcaklığı zamanı değiştiriyor',relation:'Gündüz sıcaklığından akşam yürüyüşüne',evidence:[causal],timeAffectsBehavior:true,timeConditionEvidence:'Gündüz kum çok sıcak olduğu için',behaviorEvidence:'Deniz yürüyüşünü akşam serinliğine bıraktı.',causalEvidence:causal},{...draft,taskTemplateId:timeTaskId,prompt:'Deniz yürüyüşünü neden akşama bırakmıştır?',answer:'Gündüz kum çok sıcak olduğu için akşam serinliğini beklemiştir.',criteria:['Gündüz kumun sıcak olmasıyla akşam yürüme seçimini ilişkilendirme'],evidence:causal},{checks,reason:'Zaman koşulu davranışı etkiliyor',evidence:[causal]}];
 const result=await generateReviewedReadingQuestion({passage:timed,skillId,taskId:timeTaskId,experimentalTimeBehaviorPilot:true,questionType:'short-open',model:async()=>replies.shift()});
 assert.equal(result.supported,true);assert.equal(result.generationReview?.status,'automated-checks-passed');
});

test('unvalidated time behavior generation is disabled without calling a model',async()=>{
 let calls=0;const result=await generateReviewedReadingQuestion({passage,skillId,taskId:'reviewed-reading:T.O.5.13:b:4',questionType:'short-open',model:async()=>{calls++;return {};}});
 assert.equal(calls,0);assert.equal(result.supported,false);assert.match(result.reason,/otomatik üretim henüz doğrulanmadı/);
});
test('experimental teacher pack reaches all stages without held-out evaluation data',async()=>{
 const prompts:string[]=[];
 const replies=[{supported:true,reason:'Akıntı ile tehlike ilişkisi var',relation:'Akıntı boğulma tehlikesi doğuruyor',evidence:[quote]},draft,{checks,reason:'Metne dayalı bağlantı',evidence:[quote]}];
 await generateReviewedReadingQuestion({passage,skillId,taskId,questionType:'short-open',experimentalTeacherExamplePack:true,model:async(prompt)=>{prompts.push(prompt);return replies.shift();}});
 const record=readingTeacherExamplePack.records.find(r=>r.taskId===taskId)!;
 assert.equal(prompts.length,3);
 for(const prompt of prompts){assert.ok(prompt.includes(record.negative.passageText));for(const r of readingTeacherExamplePack.records)for(const evaluation of r.evaluation)assert.ok(!prompt.includes(evaluation.passageText));}
 assert.ok(prompts[1].includes(record.positive.answerExamples[0].answer));
});
