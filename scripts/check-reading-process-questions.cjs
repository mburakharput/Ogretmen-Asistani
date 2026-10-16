const fs=require('node:fs'),assert=require('node:assert/strict'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
const texts=require('./reviewed-reading-fixtures.cjs')('process');
const data=require('../app/sinavlar/reading-process-question-data.json');
const {processReadingReview,processReadingDrafts,processReadingQuestion,unpreparedProcessReadingDrafts,validProcessReadingPacket}=require('../app/sinavlar/reading-process-questions.ts');
const {readingQuestionMenu}=require('../app/sinavlar/reading-question-menu.ts');
const {questionErrors,decodeStore}=require('../app/sinavlar/model.ts');
const {questionTypeCatalog}=require('../app/sinavlar/outcome-skill-catalog.ts');
const {paperTaskEligible}=require('../app/sinavlar/question-task-adaptation.ts');
const {scopeRowValid,questionMatchesScope,randomQuestionScope}=require('../app/sinavlar/exam-question-scope.ts');
const {detailedQuestionCoverage}=require('../app/sinavlar/question-pool-targets.ts');
const {randomScenarioQuestions}=require('../app/sinavlar/random-question-selection.ts');
const pool=[];let count=0;
assert.equal(data.texts.length,61);
for(const text of texts){
 const review=processReadingReview(text);assert.ok(review.entry,text.title);const entry=review.entry;assert.equal(entry.records.length,text.id.startsWith('science-reading-')?60:55);assert.equal(entry.teacherApproved,false);
 assert.ok(processReadingReview({...text,title:'Özel başlığım'}).entry);
 for(const changed of [{...text,text:text.text+' Değişti.'},{...text,id:'new-text'},{...text,grade:6},{...text,image:{changed:true}}])assert.equal(processReadingReview(changed).entry,null);
 const menu=readingQuestionMenu(text);
 for(const outcome of ['T.O.5.1','T.O.5.3']){const rows=entry.records.filter(r=>r.taskId.startsWith('reviewed-reading:'+outcome+':'));assert.equal(rows.length,10);for(const letter of ['a','b'])assert.equal(rows.filter(r=>r.component===outcome+'/'+letter).length,5);}
 for(const row of entry.records.filter(r=>['T.O.5.1','T.O.5.3'].includes(r.component.split('/')[0]))){
  assert.equal(menu.find(o=>o.task.template.id===row.taskId).canPrepare,!!row.drafts.length);
  assert.equal(new Set(row.drafts.map(d=>d.id)).size,row.drafts.length);
  for(const draft of row.drafts){
   count++;assert.ok(draft.question.length<=240);assert.ok(!/###|Koşul:|Karar:|\[[^\]]+\]/u.test(draft.question));
   assert.ok(draft.acceptedAlternatives.length&&draft.wrongExamples.length);assert.equal(draft.criteria.reduce((n,c)=>n+c.points,0),10);
   assert.ok(draft.evidence.every(q=>text.text.includes(q)));
   const packet=entry.cases.find(p=>p.id===draft.caseId);assert.ok(packet);assert.equal(packet.teacherScenario,!!packet.context);
   assert.equal(packet.materials.length,0,'Soruya ilgisiz ikinci metin veya uydurma belge eklenmez.');
   assert.ok(!/ifadeyi (?:metinden )?yaz|A ve B|hangi kopyayı|Öğrenmek istediğin konu:/u.test(draft.question));
   assert.ok(text.text.startsWith(packet.visibleText));
   const item=processReadingQuestion(text,row.taskId,'short-open','standard',draft.id);assert.equal(item.supported,true);assert.ok(item.prompt.includes(packet.context));assert.ok(packet.materials.every(m=>item.prompt.includes(m)));assert.ok(item.prompt.endsWith(draft.question));
   const outcome=row.component.split('/')[0],skillId='reviewed-reading-skill:'+row.component;
   const question={id:draft.id,grade:5,subject:'Türkçe',program:'2026–2027',name:'Görev sorusu',outcome,skillIds:[skillId],taskTemplateIds:[row.taskId],questionType:'short-open',expectedAnswerFormat:questionTypeCatalog.find(t=>t.id==='short-open').expectedAnswerFormat,questionVariationId:'standard',readingTextId:text.id,text:item.prompt,answer:item.answer,rubric:draft.criteria.map(c=>`${c.criterion}: ${c.points} puan`).join('\n'),points:10,source:text.source,approved:false,sharedPassage:item.readingStimulus,readingTaskPacket:item.readingTaskPacket};
   assert.deepEqual(questionErrors(question),[],text.title+' '+row.taskId);assert.equal(paperTaskEligible(question),true);assert.equal(validProcessReadingPacket(question),true);
   assert.equal(paperTaskEligible({...question,readingTaskPacket:undefined}),false,'Materyalsiz eski soru paketten yararlanamaz.');
   assert.equal(paperTaskEligible({...question,text:draft.question}),!packet.context,'Gereken görev koşulları silinirse seçim kapanır; koşulsuz soru olduğu gibi açılır.');
   assert.equal(paperTaskEligible({...question,readingTaskPacket:{...question.readingTaskPacket,sourceText:'Başka kaynak'}}),false);
   assert.equal(paperTaskEligible({...question,sharedPassage:{...question.sharedPassage,text:'Başka bölüm'}}),false);
   const scope={outcome,componentId:row.component,skillId,taskId:row.taskId,questionType:'short-open',answerType:question.expectedAnswerFormat};assert.equal(scopeRowValid(scope),true);assert.equal(questionMatchesScope(question,[scope]),true);
   if(row.taskId.endsWith(':b:5')&&outcome==='T.O.5.3'){assert.ok(question.sharedPassage.text.length<text.text.length);assert.equal(paperTaskEligible({...question,sharedPassage:{id:text.id,text:text.text}}),false,'Hikâyenin görünmeyen devamı sınava sızmaz.');}
   pool.push(question);
  }
  if(!row.drafts.length)assert.equal(processReadingQuestion(text,row.taskId).supported,false);
 }
}
assert.equal(count,1554);assert.equal(new Set(pool.map(q=>q.id)).size,count);
const restored=decodeStore(JSON.stringify({version:1,questions:pool.slice(0,4),scenarios:[],exams:[],passages:[]}));assert.equal(restored.questions.length,4);assert.ok(restored.questions.every(paperTaskEligible),'Paket metaverisi kayıtta korunur.');
const leaf=texts[0],task='reviewed-reading:T.O.5.1:a:1',drafts=processReadingDrafts(leaf,task);assert.equal(drafts.length,2);const already=pool.filter(q=>q.id===drafts[0].id);assert.equal(unpreparedProcessReadingDrafts(leaf,task,already).length,1);assert.equal(unpreparedProcessReadingDrafts(leaf,task,pool).length,0);
const subset=pool.filter(q=>q.readingTextId===leaf.id&&q.outcome==='T.O.5.1').slice(0,3);const picked=randomScenarioQuestions(subset.map(q=>({...q,approved:true})),{requirements:[{outcome:'T.O.5.1',count:3}]},()=>0);assert.equal(picked.length,3);assert.ok(picked.every(q=>q.sharedPassage.id===leaf.id));
assert.ok(randomQuestionScope('T.O.5.1',()=>0));assert.ok(randomQuestionScope('T.O.5.3',()=>0));
const coverage=detailedQuestionCoverage(pool.slice(0,2)).find(r=>r.outcome.code==='T.O.5.1');assert.ok(coverage);assert.ok(coverage.scopes.some(s=>s.paper&&s.count===2));
const b1=processReadingQuestion(leaf,'reviewed-reading:T.O.5.1:b:1');assert.ok(!b1.criteria.some(c=>/sözlük/i.test(c)),'Sorulmayan yardımcı kaynak seçim sorusunun puan şartı olmaz.');
assert.ok(!/^Durum:|^Soru:/.test(b1.prompt));assert.ok(!b1.prompt.includes('A metni'));
const undated=processReadingReview(leaf).entry.records.find(r=>r.taskId==='reviewed-reading:T.O.5.1:b:3');assert.equal(undated.status,'needs-material');assert.equal(undated.drafts.length,0,'Dönem bilgisi olmayan metne uydurma duyuru eklenmez.');
const dated=texts.find(t=>t.id==='maarif-local-text-v1-B013');const periods=processReadingReview(dated).entry.records.find(r=>r.taskId==='reviewed-reading:T.O.5.1:b:3').drafts;assert.equal(periods.length,2);assert.ok(periods.some(d=>d.question.includes('yapıldığı'))&&periods.some(d=>d.question.includes('Kıbrıs')),'Gerçek iki farklı dönem ayrı soru olarak korunur.');
assert.ok(data.texts.every(t=>t.records.find(r=>r.taskId==='reviewed-reading:T.O.5.3:a:5').status==='needs-material'),'Metinde olmayan ek bağlantı uydurulmaz.');
assert.equal(processReadingQuestion({...leaf,id:'new-text'},task).supported,false);assert.equal(processReadingQuestion(leaf,task,'long-open').supported,false);assert.equal(processReadingQuestion(leaf,task,'short-open','standard','wrong-id').supported,false);
console.log('T.O.5.1/T.O.5.3: 61 metin, 1220 eşleşme, 1554 aday; tek metin, gerekli koşullar, puanlama, sınav seçimi, kayıt ve kaynak sürümü kontrolleri geçti.');
