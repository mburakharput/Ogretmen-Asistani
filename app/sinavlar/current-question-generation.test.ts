import assert from "node:assert/strict";
import test from "node:test";
import {generationTask,questionCoverage,taskFormats} from "./current-question-generation";
import {resolveTaskTemplatesForSkill} from "./grade5-question-skill-resolution";
import {validateSkillResult} from "./text-skill-generation";
import {sourceUrl} from "./question-source-links";
import {adaptReviewedQuestion} from "./question-task-adaptation";
import {wordingIssue} from "./short-question-wording";
import rows from "./reviewed-question-pool-2026-10-10.json";
import type {Question} from "./model";
const id="pilot:T.O.5.20:synonym-near",task=resolveTaskTemplatesForSkill(id)[0].template;
const passage={id:"p",grade:5,title:"Örnek",text:"Ece küçük çantasını aldı ve hızlı adımlarla yürüdü. Arkadaşına yardım etmek için acele ediyordu.",source:"Öğretmen metni",author:"",tags:"",genre:"story" as const,createdAt:"2026-10-10"};
test("generation binds exact current skill, task, response type and source evidence",()=>{
 const result={skillId:id,taskTemplateId:task.id,supported:true,reason:"",questionType:taskFormats(id,task.id)[0].id,prompt:"Hızlı sözcüğünün bağlama uygun eş anlamlısını yazınız.",answer:"Çabuk",criteria:["Bağlamdaki anlamı koruma"],evidence:"hızlı adımlarla yürüdü"};
 assert.equal(validateSkillResult(result,id,passage,task.id).taskTemplateId,task.id);
 for(const patch of [{taskTemplateId:"wrong"},{questionType:"oral-performance"},{evidence:"Ece okula gitti."},{prompt:"Uzun açıklama. ".repeat(30)}])assert.throws(()=>validateSkillResult({...result,...patch},id,passage,task.id));
 assert.throws(()=>generationTask("pilot:T.O.5.20:antonym",task.id));
});
test("source importer permits exact HTTPS hosts and rejects local/private and redirected destinations",()=>{
 assert.equal(sourceUrl("https://bilimcocuk.tubitak.gov.tr/e-arsiv/").hostname,"bilimcocuk.tubitak.gov.tr");
 for(const url of ["http://bilimcocuk.tubitak.gov.tr/","https://localhost/","https://127.0.0.1/","https://bilimcocuk.tubitak.gov.tr.evil.test/","https://user:pass@bilimcocuk.tubitak.gov.tr/","https://bilimcocuk.tubitak.gov.tr:444/"])assert.throws(()=>sourceUrl(url));
});
test("all reviewed active questions have short instructions, retain originals and do not overwrite teacher edits",()=>{
 for(const row of rows.filter(r=>r.decision!=="remove"||r.requiresMissingVisual)){
  const original:Question={id:row.text,grade:5,subject:"Türkçe",program:"2026",outcome:row.outcome,text:row.text,answer:row.answer,rubric:row.rubric,points:10,source:"Eski sınav",approved:false,sharedPassage:row.passage?{id:"p",text:row.passage}:undefined,...(row.requiresMissingVisual?{layout:{kind:"standard",prompt:row.text,entries:["Eski materyal"],imageLayout:"auto"}}:{})};
  const current=adaptReviewedQuestion(original,"2026-10-10T15:00:00Z")!;
  assert.equal(wordingIssue(current.text),"",row.outcome);assert.equal(current.adaptation?.previousQuestion.text,original.text);
  const legacy=adaptReviewedQuestion(original,"2026-10-10T15:00:00Z",false)!;
  if(legacy.text!==current.text){assert.equal(adaptReviewedQuestion(legacy,"2026-10-10T15:00:00Z")?.text,current.text);assert.equal(adaptReviewedQuestion({...legacy,text:legacy.text+" Öğretmen düzenlemesi"},"2026-10-10T15:00:00Z"),null);}
 }
});
test("coverage excludes duplicate copies, mismatched bindings and held questions",()=>{
 const q:Question={id:"a",grade:5,subject:"Türkçe",program:"2026",outcome:"T.O.5.20",skillIds:[id],taskTemplateIds:[task.id],text:"Hızlı sözcüğünü anlamı korunacak biçimde değiştiriniz.",answer:"Çabuk",rubric:"1 puan",points:1,source:"Örnek",approved:false};
 const row=questionCoverage([q,{...q,id:"copy"},{...q,id:"wrong",outcome:"T.Y.5.13"},{...q,id:"held",text:"Başka soru",pedagogicalReview:{status:"needs-revision",reason:"Eksik",reviewedAt:"2026-10-10"}}]).find(r=>r.outcome.code===q.outcome)!;
 assert.equal(row.count,1);assert.equal(row.skills.find(s=>s.id===id)?.tasks.find(t=>t.id===task.id)?.count,1);
});
