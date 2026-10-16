const fs=require('node:fs'),assert=require('node:assert/strict'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
const data=require('../app/sinavlar/reading-process-question-data.json');
const texts=require('./reviewed-reading-fixtures.cjs')('process');
const {readingQuestionMenu}=require('../app/sinavlar/reading-question-menu.ts');
const {recordedReadingSelection}=require('../app/sinavlar/recorded-reading-drafts.ts');
const {validProcessReadingPacket}=require('../app/sinavlar/reading-process-questions.ts');
const {paperTaskEligible}=require('../app/sinavlar/question-task-adaptation.ts');
const {scopeRowValid}=require('../app/sinavlar/exam-question-scope.ts');
const {decodeStore}=require('../app/sinavlar/model.ts');
let count=0,pending=0;const questions=[];
for(const text of texts){
 const entry=data.texts.find(t=>t.textId===text.id),rows=entry.records.filter(r=>r.component==='T.O.5.20/b'),menu=readingQuestionMenu(text);
 assert.equal(rows.length,5);
 for(const r of rows){
  const option=menu.find(o=>o.task.template.id===r.taskId);assert.ok(option);
  if(!r.drafts.length){if(r.status==='pending')pending++;assert.equal(option.status,r.status==='pending'?'pending':'unsupported');assert.equal(option.canPrepare,false);continue;}
  assert.equal(option.status,'ready');assert.equal(option.candidateCount,r.drafts.length);
  const selection=recordedReadingSelection({passage:text,year:'2026–2027',taskId:r.taskId,taskName:option.task.template.description,skillId:option.skill.id,questionType:'short-open',variationId:'standard'});
  assert.deepEqual(selection.issues,[]);assert.equal(selection.drafts.length,r.drafts.length);
  assert.equal(new Set(r.drafts.map(d=>d.id)).size,r.drafts.length);
  for(const [i,d]of r.drafts.entries()){
   const q=selection.drafts[i].question;count++;questions.push(q);
   assert.ok(validProcessReadingPacket(q));assert.ok(paperTaskEligible(q));assert.equal(q.outcome,'T.O.5.20');assert.equal(q.readingTaskPacket.version,data.vocabularyGroupVersion);
   assert.ok(scopeRowValid({outcome:q.outcome,componentId:r.component,skillId:option.skill.id,taskId:r.taskId,questionType:'short-open',answerType:q.expectedAnswerFormat}));
   assert.ok(d.evidence.length&&d.evidence.every(s=>text.text.includes(s)));
   assert.equal(d.criteria.reduce((n,c)=>n+c.points,0),q.points);
   assert.ok(!/eşleştiriniz|seçeneklerden|cümle kurunuz|katkısını açıklayınız/iu.test(q.text));
   assert.ok(!q.layout||['definition-words','word-meanings','puzzle-rows','puzzle-columns','puzzle-crossword'].includes(q.layout.kind));
   assert.equal(paperTaskEligible({...q,readingTaskPacket:{...q.readingTaskPacket,version:'vocabulary-groups-2026-10-16-v1'}}),false,'Eski anlam tahmini kaydı yeni anlam incelemesi yerine geçmez.');
   assert.equal(paperTaskEligible({...q,sharedPassage:{...q.sharedPassage,text:'Farklı metin'}}),false);
  }
 }
 // Lists are not mistaken for contextual inference blueprints after migration.
 assert.ok(entry.records.filter(r=>r.component==='T.O.5.5/b').flatMap(r=>r.drafts).every(d=>!d.layout));
}
const drafts=id=>data.texts.find(t=>t.textId===id).records.filter(r=>r.component==='T.O.5.20/b').flatMap(r=>r.drafts);
const frog=drafts('prepared-fable-scorpion-frog-v1');assert.ok(frog.some(d=>d.answer==='aklına yatmak'));assert.ok(frog.some(d=>d.question.includes('aklına yatmış')&&d.answer.includes('inandırıcı')));
const whistle=drafts('maarif-local-folktale-v1-O002');assert.equal(whistle.filter(d=>d.question.includes('atasözünü')||d.question.includes('Parayı veren düdüğü çalar')).length,2,'Gerçek atasözü iki yönde sorulur.');
const pitcher=drafts('maarif-local-text-v1-O004');assert.equal(pitcher.filter(d=>d.vocabularyWords.some(w=>w.meaningKind==='yan')).length,4,'İki ayrı yan anlam kullanımı iki yönde sorulur.');
const metaphor=drafts('maarif-local-text-v1-B006');assert.ok(metaphor.some(d=>d.answer==='hevesi kırılmamak'));assert.ok(metaphor.some(d=>d.answer==='Bir işi yapma isteğini kaybetmemek.'));
const ergenekon=drafts('maarif-local-turkish-v1-O011');assert.ok(ergenekon.some(d=>d.question.includes('Ayrı ayrı yazınız.')));
assert.ok(pending>0,'İncelenmemiş alanlar hazır diye açılmaz.');
const restored=decodeStore(JSON.stringify({version:1,questions:questions.slice(-10),scenarios:[],exams:[],passages:[]}));assert.ok(restored.questions.every(paperTaskEligible));
console.log(`${texts.length} metinde ${count} açık cevap/bulmaca adayı; doğru çıktı, açık cevap, iki yönlü deyim/atasözü, yan/mecaz anlam, çoklu kullanım ve ${pending} bekleyen inceleme doğrulandı.`);
