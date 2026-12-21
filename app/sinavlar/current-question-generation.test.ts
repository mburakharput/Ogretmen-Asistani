import assert from "node:assert/strict";
import test from "node:test";
import {generationTask,questionCoverage,taskFormats} from "./current-question-generation";
import {adaptQuestionPool} from "./question-task-adaptation";
import {emptyStore} from "./model";
import {resolveTaskTemplatesForSkill} from "./grade5-question-skill-resolution";
import {validateSkillResult} from "./text-skill-generation";
import {sourceUrl} from "./question-source-links";
import {adaptReviewedQuestion} from "./question-task-adaptation";
import {wordingIssue} from "./short-question-wording";
import rows from "./reviewed-question-pool-2026-10-10.json";
import type {Question} from "./model";
const id="reviewed-reading-skill:T.O.5.20/a",task=resolveTaskTemplatesForSkill(id)[0].template;
const passage={id:"p",grade:5,title:"Örnek",text:"Ece küçük çantasını aldı ve hızlı adımlarla yürüdü. Arkadaşına yardım etmek için acele ediyordu.",source:"Öğretmen metni",author:"",tags:"",genre:"story" as const,createdAt:"2026-10-10"};
test("generation binds exact current skill, task, response type and source evidence",()=>{
 const result={skillId:id,taskTemplateId:task.id,supported:true,reason:"",questionType:taskFormats(id,task.id)[0].id,prompt:"Hızlı sözcüğünün bağlama uygun eş anlamlısını yazınız.",answer:"Çabuk",criteria:["Bağlamdaki anlamı koruma"],evidence:"hızlı adımlarla yürüdü"};
 assert.equal(validateSkillResult(result,id,passage,task.id).taskTemplateId,task.id);
 for(const patch of [{taskTemplateId:"wrong"},{questionType:"oral-performance"},{evidence:"Ece okula gitti."},{prompt:"Uzun açıklama. ".repeat(55)}])assert.throws(()=>validateSkillResult({...result,...patch},id,passage,task.id));
 assert.throws(()=>generationTask("pilot:T.O.5.20:antonym",task.id),/Güncel alt beceri bulunamadı/);
});
test("source importer permits exact HTTPS hosts and rejects local/private and redirected destinations",()=>{
 assert.equal(sourceUrl("https://bilimcocuk.tubitak.gov.tr/e-arsiv/").hostname,"bilimcocuk.tubitak.gov.tr");
 for(const url of ["http://bilimcocuk.tubitak.gov.tr/","https://localhost/","https://127.0.0.1/","https://bilimcocuk.tubitak.gov.tr.evil.test/","https://user:pass@bilimcocuk.tubitak.gov.tr/","https://bilimcocuk.tubitak.gov.tr:444/"])assert.throws(()=>sourceUrl(url));
});
test("reviewed legacy questions preserve teacher data when no longer supported by the current catalog",()=>{
 const originals:Question[]=rows.filter(r=>r.decision!=="remove"||r.requiresMissingVisual).map((row,index)=>({
  id:`legacy-${index}`,grade:5,subject:"Türkçe",program:"2026",outcome:row.outcome,
  text:row.text,answer:row.answer,rubric:row.rubric,points:10,source:"Eski sınav",approved:false,
  sharedPassage:row.passage?{id:"p",text:row.passage}:undefined,
  ...(row.requiresMissingVisual?{layout:{kind:"standard" as const,prompt:row.text,entries:["Eski materyal"],imageLayout:"auto" as const}}:{})
 }));
 const migrated=adaptQuestionPool({...emptyStore(),questions:originals},"2026-10-10T15:00:00Z");
 const migratedById=new Map(migrated.questions.map(q=>[q.id,q]));
 let unchanged=0,adapted=0;
 for(const original of originals){
  const current=migratedById.get(original.id);
  if(!current)continue; // Explicit duplicate migration may remove equivalent questions.
  if(!current.adaptation){
   unchanged++;
   assert.equal(current.text,original.text);
   assert.equal(current.answer,original.answer);
   assert.equal(current.rubric,original.rubric);
   assert.equal(current.approved,original.approved);
   assert.equal(adaptReviewedQuestion({...original,text:original.text+" Öğretmen düzenlemesi"},"2026-10-10T15:00:00Z"),null);
   continue;
  }
  adapted++;
  assert.equal(wordingIssue(current.text),"",original.outcome);
  assert.equal(current.adaptation.previousQuestion.text,original.text);
  const direct=adaptReviewedQuestion(original,"2026-10-10T15:00:00Z");
  assert.equal(current.text,direct?.text);
  assert.equal(adaptReviewedQuestion({...current,text:current.text+" Öğretmen düzenlemesi"},"2026-10-10T15:00:00Z"),null);
 }
 assert.ok(unchanged>0,"Güncel olmayan okuma kurguları sessizce dönüştürülmemeli");
 assert.ok(adapted>0,"Desteklenen uyarlama işlemleri çalışmalı");
});
test("coverage excludes duplicate copies, mismatched bindings and held questions",()=>{
 const q:Question={id:"a",grade:5,subject:"Türkçe",program:"2026",outcome:"T.O.5.20",skillIds:[id],taskTemplateIds:[task.id],text:"Hızlı sözcüğünü anlamı korunacak biçimde değiştiriniz.",answer:"Çabuk",rubric:"1 puan",points:1,source:"Örnek",approved:false};
 const row=questionCoverage([q,{...q,id:"copy"},{...q,id:"wrong",outcome:"T.Y.5.13"},{...q,id:"held",text:"Başka soru",pedagogicalReview:{status:"needs-revision",reason:"Eksik",reviewedAt:"2026-10-10"}}]).find(r=>r.outcome.code===q.outcome)!;
 assert.equal(row.count,1);assert.equal(row.skills.find(s=>s.id===id)?.tasks.find(t=>t.id===task.id)?.count,1);
 assert.equal(row.unbound,0);
});
