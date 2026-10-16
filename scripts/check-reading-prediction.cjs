const fs=require('node:fs'),assert=require('node:assert/strict'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
const data=require('../app/sinavlar/reading-process-question-data.json');
const texts=require('./reviewed-reading-fixtures.cjs')('process');
const {readingQuestionMenu}=require('../app/sinavlar/reading-question-menu.ts');
const {processReadingQuestion,validProcessReadingPacket}=require('../app/sinavlar/reading-process-questions.ts');
const {recordedReadingSelection}=require('../app/sinavlar/recorded-reading-drafts.ts');
const {questionErrors,examErrors,selectQuestions}=require('../app/sinavlar/model.ts');
const {paperTaskEligible}=require('../app/sinavlar/question-task-adaptation.ts');
const {randomScenarioQuestions}=require('../app/sinavlar/random-question-selection.ts');
const {compatibleReadingStimuli,selectCompatibleReadingQuestions}=require('../app/sinavlar/reading-stimulus-compatibility.ts');
const {scopeRowValid}=require('../app/sinavlar/exam-question-scope.ts');
const pool=[];let decisions=0,multiple=0;
for(const text of texts){
 const entry=data.texts.find(e=>e.textId===text.id),rows=entry.records.filter(r=>r.taskId.startsWith('reviewed-reading:T.O.5.4:'));
 assert.equal(rows.length,15);for(const letter of ['a','b','c'])assert.equal(rows.filter(r=>r.component.endsWith('/'+letter)).length,5);
 const menu=readingQuestionMenu(text);
 for(const r of rows){
  decisions++;if(r.drafts.length>1)multiple++;
  const option=menu.find(o=>o.task.template.id===r.taskId);assert.ok(option);assert.equal(option.canPrepare,!!r.drafts.length);assert.equal(option.candidateCount,r.drafts.length);
  if(r.taskId.endsWith(':a:2')||r.taskId.endsWith(':c:2')){assert.equal(r.status,'needs-material');assert.equal(r.drafts.length,0);}
  const selection=recordedReadingSelection({passage:text,year:'2026–2027',taskId:r.taskId,taskName:option.task.template.description,skillId:option.skill.id,questionType:'short-open',variationId:'standard'});
  assert.deepEqual(selection.issues,[]);assert.equal(selection.drafts.length,r.drafts.length);
  if(!r.drafts.length)assert.equal(processReadingQuestion(text,r.taskId).supported,false);
  for(const [i,d]of r.drafts.entries()){
   const p=entry.cases.find(c=>c.id===d.caseId),q=selection.drafts[i].question;assert.ok(p);
   assert.ok(p.visibleText===entry.title||(text.text.startsWith(p.visibleText)&&p.visibleText.length<text.text.length));
   assert.ok(d.evidence.every(e=>p.visibleText.includes(e)||p.materials.some(m=>m.includes(e))),'Her dayanak öğrenciye gösterilen uyarıcıda olmalı.');
   assert.ok(d.acceptedAlternatives.length&&d.wrongExamples.length);assert.ok(d.note.includes('gerçek devamıyla aynı tahmin zorunlu değildir'));
   assert.equal(d.criteria.reduce((n,c)=>n+c.points,0),10);assert.deepEqual(questionErrors(q),[]);assert.equal(paperTaskEligible(q),true);assert.equal(validProcessReadingPacket(q),true);
   assert.equal(q.sharedPassage.text,p.visibleText);assert.notEqual(q.sharedPassage.text,text.text);
   assert.equal(paperTaskEligible({...q,sharedPassage:{id:text.id,text:text.text}}),false,'Gizlenen devam sınava geçirilemez.');
   assert.equal(paperTaskEligible({...q,text:d.question}),false,'Gerekli uyarıcı koşulu kaldırılamaz.');
   assert.equal(paperTaskEligible({...q,readingTaskPacket:undefined}),false);
   assert.ok(scopeRowValid({outcome:'T.O.5.4',componentId:r.component,skillId:option.skill.id,taskId:r.taskId,questionType:'short-open',answerType:q.expectedAnswerFormat}));
   assert.equal(processReadingQuestion({...text,text:text.text+' Değişti.'},r.taskId).supported,false);
   assert.equal(processReadingQuestion({...text,id:'new-text'},r.taskId).supported,false);
   assert.equal(processReadingQuestion(text,r.taskId,'long-open').supported,false);
   pool.push(q);
  }
 }
}
assert.equal(decisions,915);assert.equal(pool.length,374);assert.ok(multiple>0);assert.equal(new Set(pool.map(q=>q.id)).size,pool.length);
const source=texts.find(t=>t.id==='maarif-local-text-v1-O002'),same=pool.filter(q=>q.readingTextId===source.id),first=same.find(q=>q.taskTemplateIds[0].endsWith(':b:4')),later=same.find(q=>q.taskTemplateIds[0].endsWith(':b:3'));
assert.ok(first&&later);assert.ok(first.sharedPassage.text.length<later.sharedPassage.text.length);assert.equal(compatibleReadingStimuli(first,later),false);
const title=same.find(q=>q.taskTemplateIds[0].endsWith(':b:1'));assert.equal(compatibleReadingStimuli(title,first),false);
const full={...first,id:'full-source',outcome:'T.O.5.6',taskTemplateIds:['reviewed-reading:T.O.5.6:a:1'],sharedPassage:{id:source.id,text:source.text}};
assert.equal(compatibleReadingStimuli(first,full),false);assert.equal(compatibleReadingStimuli(full,first),false);
assert.equal(compatibleReadingStimuli(first,{...first,id:'same-stop'}),true);
const withTitle=same.find(q=>q.taskTemplateIds[0].endsWith(':a:5')&&q.sharedPassage.text===first.sharedPassage.text);
assert.ok(withTitle);assert.equal(compatibleReadingStimuli(first,withTitle),false,'Aynı bölümün yanına eklenen başlık, diğer sorunun görmediği bir ipucunu açamaz.');
const requested={requirements:[{outcome:'T.O.5.4',count:3},{outcome:'T.O.5.6',count:1}]};
for(const selected of [selectCompatibleReadingQuestions([...same,full],requested.requirements),randomScenarioQuestions([...same,full],requested,()=>0)])for(const q of selected)assert.ok(selected.every(other=>compatibleReadingStimuli(q,other)));
const scenario={id:'prediction',title:'Tahmin sınavı',source:'Öğretmen',subject:'Türkçe',grade:5,program:'2026–2027',requirements:[{outcome:'T.O.5.4',count:2}]};
const conflict=[{...first,approved:true,points:50},{...later,approved:true,points:50}];
assert.ok(examErrors(conflict,scenario).some(e=>e.includes('devamını açığa çıkaran')),'Elle seçimde de gizlenen devam korunmalı.');
const chosen=selectQuestions(conflict,scenario);assert.ok(chosen.length<2,'Normal seçim de farklı durakları birlikte alamaz.');
const renamed=processReadingQuestion({...source,title:'Kişisel başlığım'},'reviewed-reading:T.O.5.4:b:1');assert.equal(renamed.supported,true);assert.equal(renamed.readingStimulus.text,source.title,'İncelenen kaynak başlığı uyarıcı olarak korunur.');
console.log(`T.O.5.4: 61 metin, ${decisions} karar, ${pool.length} aday ve ${multiple} çoklu adaylı kurgu; gizli devam, açık uçlu kabul, menü, sınav ve kaynak sürümü kontrolleri geçti.`);
