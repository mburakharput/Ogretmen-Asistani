const fs=require('node:fs'),assert=require('node:assert/strict'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
const data=require('../app/sinavlar/reading-process-question-data.json');
const plans=require('./reading-vocabulary-plans.cjs');
const texts=require('./reviewed-reading-fixtures.cjs')('process');
const {readingQuestionMenu}=require('../app/sinavlar/reading-question-menu.ts');
const {processReadingQuestion,validProcessReadingPacket}=require('../app/sinavlar/reading-process-questions.ts');
const {recordedReadingSelection}=require('../app/sinavlar/recorded-reading-drafts.ts');
const {paperTaskEligible}=require('../app/sinavlar/question-task-adaptation.ts');
const {questionErrors,decodeStore}=require('../app/sinavlar/model.ts');
const {scopeRowValid}=require('../app/sinavlar/exam-question-scope.ts');
let decisions=0,multiple=0;const pool=[];
const row=(suffix,task)=>data.texts.find(t=>t.textId.endsWith(suffix)).records.find(r=>r.taskId==='reviewed-reading:T.O.5.5:'+task);
for(const text of texts){
 const entry=data.texts.find(t=>t.textId===text.id),rows=entry.records.filter(r=>r.component.startsWith('T.O.5.5/')),menu=readingQuestionMenu(text);
 assert.equal(rows.length,15);for(const letter of ['a','b','c'])assert.equal(rows.filter(r=>r.component.endsWith('/'+letter)).length,5);
 for(const r of rows){
  decisions++;if(r.drafts.length>1)multiple++;
  const option=menu.find(o=>o.task.template.id===r.taskId);assert.ok(option);assert.equal(option.canPrepare,!!r.drafts.length);assert.equal(option.candidateCount,r.drafts.length);
  if(r.component.endsWith('/c')){assert.equal(r.drafts.length,0,'Gerçek ilk tahmin ve kaynak/yardım olmadan kontrol görevi hazır değildir.');assert.ok(['needs-material','unsupported'].includes(r.status));}
  const selection=recordedReadingSelection({passage:text,year:'2026–2027',taskId:r.taskId,taskName:option.task.template.description,skillId:option.skill.id,questionType:'short-open',variationId:'standard'});
  assert.deepEqual(selection.issues,[]);assert.equal(selection.drafts.length,r.drafts.length);
  assert.equal(new Set(r.drafts.map(d=>d.id)).size,r.drafts.length);
  for(const [i,d]of r.drafts.entries()){
   const q=selection.drafts[i].question,p=entry.cases.find(c=>c.id===d.caseId);
   assert.equal(p.visibleText,text.text);assert.equal(p.materials.length,0);assert.equal(p.context,'');assert.ok(d.evidence.every(e=>text.text.includes(e)));
   assert.deepEqual(questionErrors(q),[]);assert.ok(validProcessReadingPacket(q));assert.ok(paperTaskEligible(q));assert.equal(q.readingTaskPacket.version,data.vocabularyVersion);assert.equal(q.generationReview.version,q.readingTaskPacket.version);
   assert.ok(scopeRowValid({outcome:'T.O.5.5',componentId:r.component,skillId:option.skill.id,taskId:r.taskId,questionType:'short-open',answerType:q.expectedAnswerFormat}));
   assert.equal(d.criteria.reduce((n,c)=>n+c.points,0),d.maxPoints);assert.ok(d.acceptedAlternatives.length&&d.wrongExamples.length);
   if(r.component.endsWith('/a'))assert.equal(d.criteria.length,2,'Ön bilgi bağlantısı anlam karşılığından ayrı ölçülür.');
   if(!r.component.endsWith('/b')){assert.ok(d.note.includes('sözlükten alıntı değildir'));assert.ok(d.note.includes('önceden bilen'));}
   assert.equal(paperTaskEligible({...q,readingTaskPacket:undefined}),false);
   assert.equal(paperTaskEligible({...q,sharedPassage:{...q.sharedPassage,text:'Başka bağlam'}}),false);
   assert.equal(processReadingQuestion({...text,text:text.text+' Yeni cümle.'},r.taskId).supported,false);
   assert.equal(processReadingQuestion({...text,id:'new-text'},r.taskId).supported,false);
   assert.equal(processReadingQuestion({...text,grade:6},r.taskId).supported,false);
   assert.equal(processReadingQuestion(text,r.taskId,'long-open').supported,false);
   assert.equal(processReadingQuestion(text,r.taskId,'short-open','standard','foreign-id').supported,false);
   assert.equal(processReadingQuestion({...text,title:'Öğretmenin başlığı'},r.taskId,'short-open','standard',d.id).supported,true);
   pool.push(q);
  }
  if(!r.drafts.length)assert.equal(processReadingQuestion(text,r.taskId).supported,false);
 }
}
assert.equal(decisions,915);assert.equal(pool.length,219);assert.ok(multiple>0);assert.equal(new Set(pool.map(q=>q.id)).size,pool.length);
assert.ok(row('O003','a:5').drafts.some(d=>d.question.includes('gevşetmiş')));
for(const [suffix,term] of [['B011','yaklaşık'],['N003','fısıldamış'],['O013','ziyafette'],['maarif-local-history-v1-O003','tipi']])assert.ok(!row(suffix,'a:1').drafts.some(d=>d.question.includes(term)),'Ön bilgi ipucu görevine bağlamda olmayan bilgi eklenmez.');
for(const suffix of ['N007','S003','S005'])assert.equal(data.texts.find(t=>t.textId.endsWith(suffix)).records.filter(r=>r.component==='T.O.5.5/a').flatMap(r=>r.drafts).length,0,'Kısa şiire ön bilgi ipucu uydurulmaz.');
assert.ok(plans.O013.find(w=>w.term==='ziyafette').excluded);
const restored=decodeStore(JSON.stringify({version:1,questions:pool.slice(0,3),scenarios:[],exams:[],passages:[]}));assert.ok(restored.questions.every(paperTaskEligible));
console.log(`T.O.5.5: 61 metin, ${decisions} karar, ${pool.length} aday, ${multiple} çoklu eşleşme; anlam/ipucu ayrımı, eksik kaynak, menü, kayıt, kaynak sürümü ve sınav kontrolleri geçti.`);
