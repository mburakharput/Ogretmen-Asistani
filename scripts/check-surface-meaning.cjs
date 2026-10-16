const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
const texts=require('./reviewed-reading-fixtures.cjs')('surface');
const data=require('../app/sinavlar/surface-meaning-reviews.json');
const {surfaceMeaningReview,surfaceMeaningQuestion,surfaceMeaningDrafts,unpreparedSurfaceMeaningDrafts}=require('../app/sinavlar/surface-meaning-review.ts');
const {readingQuestionOptions}=require('../app/sinavlar/reading-question-options.ts');
const {generateReviewedReadingQuestion}=require('../app/sinavlar/reading-generation-pipeline.ts');
const {questionErrors}=require('../app/sinavlar/model.ts');
const {readingPassage}=require('../app/sinavlar/reading-bank.ts');
const {randomScenarioQuestions}=require('../app/sinavlar/random-question-selection.ts');
const {readingBlueprints}=require('../app/sinavlar/reviewed-reading-catalog.ts');
const task=(letter,n)=>`reviewed-reading:T.O.5.6:${letter}:${n}`;
(async()=>{
 assert.equal(texts.length,61);assert.equal(data.texts.length,texts.length);
 const expected=readingBlueprints.filter(b=>b.outcomeCode==='T.O.5.6').map(b=>b.id).sort();
 let drafts=0,calls=0;const produced=[];
 for(const t of texts){
  const review=surfaceMeaningReview(t);assert.ok(review.entry,t.title);assert.equal(review.stale,false);
  const row=review.entry;assert.equal(row.sourceHash,crypto.createHash('sha256').update(t.text).digest('hex'));assert.equal(row.teacherApproved,false);
  assert.deepEqual(row.records.map(r=>r.taskId).sort(),expected);
  const menu=readingQuestionOptions(t).filter(o=>o.skill.outcomeCode==='T.O.5.6');
  assert.deepEqual(menu.map(o=>o.task.template.id).sort(),row.records.filter(r=>r.status==='ready-draft').map(r=>r.taskId).sort(),t.title+' menu');
  assert.ok(surfaceMeaningReview({...t,title:'Öğretmenin değiştirdiği başlık'}).entry);
  for(const changed of [{...t,text:t.text+' Yeni cümle.'},{...t,id:'new-text'},{...t,grade:6},{...t,image:{changed:true}}]){
   assert.equal(surfaceMeaningReview(changed).entry,null);
   assert.equal(surfaceMeaningQuestion(changed,row.records[0].taskId).supported,false);
   assert.equal(readingQuestionOptions(changed).filter(o=>o.skill.outcomeCode==='T.O.5.6').length,0);
  }
  for(const r of row.records){
   assert.equal(r.teacherApproved,false);assert.ok(r.reason);
   const skillId='reviewed-reading-skill:'+r.component;
   assert.equal(new Set(r.drafts.map(d=>d.id)).size,r.drafts.length);
   assert.equal(new Set(r.drafts.map(d=>d.question)).size,r.drafts.length);
   for(const d of r.drafts.length?r.drafts:[null]){
   const item=await generateReviewedReadingQuestion({passage:t,skillId,taskId:r.taskId,questionType:'short-open',surfaceCandidateId:d?.id,model:async()=>{calls++;throw Error('İncelenmiş kayıtta modele gidilmemeli.');}});
   assert.equal(item.supported,r.status==='ready-draft');
   if(!item.supported){assert.deepEqual(r.drafts,[]);assert.equal(item.prompt,'');continue;}
   drafts++;
   assert.ok(d.question.length<=240);assert.ok(!/\[|###|Koşul:|Karar:/.test(d.question));
   assert.ok(!/ifadeyi (?:metinden )?yaz|gösteren iki ifadeyi|süreci sınırlayan ifadeyi/u.test(d.question),'Doğrudan sorulabilecek bilgi dolambaçlı ifade avına çevrilmez.');
   assert.ok(d.evidence.length);for(const quote of d.evidence)assert.ok(t.text.includes(quote),quote);
   assert.equal(d.criteria.reduce((n,c)=>n+c.points,0),10);assert.ok(d.acceptedAlternatives.length&&d.wrongExamples.length);
   assert.equal(item.modelUsed,'controlled-surface-meaning');assert.equal(item.prompt,d.question);assert.equal(item.answer,d.answer);
   assert.equal(item.generationReview.status,'structural-checks-passed');assert.deepEqual(item.generationReview.checks,{textGrounding:true});
   assert.equal(surfaceMeaningQuestion(t,r.taskId,'long-open').supported,false);
   assert.equal(surfaceMeaningQuestion(t,r.taskId,'short-open','linked-items').supported,false);
   const q={id:d.id,subject:'Türkçe',grade:5,program:'2026–2027',name:'İncelenen soru',outcome:'T.O.5.6',skillIds:[skillId],taskTemplateIds:[r.taskId],questionType:'short-open',questionVariationId:'standard',readingTextId:t.id,text:item.prompt,answer:item.answer,rubric:item.criteria.map((c,n)=>`${c}: ${Math.floor(10/item.criteria.length)+(n<10%item.criteria.length?1:0)} puan`).join('\n'),points:10,source:t.title,approved:false,sharedPassage:readingPassage(t,t.id)};
   produced.push(q);
   assert.deepEqual(questionErrors(q),[],t.title+' '+r.taskId);
   assert.deepEqual(d.criteria.map(c=>c.points),item.criteria.map((_,n)=>Math.floor(10/item.criteria.length)+(n<10%item.criteria.length?1:0)));
   }
  }
 }
 assert.equal(calls,0);assert.equal(drafts,165);
 const bees=texts.find(t=>t.id==='maarif-local-text-v1-B003');
 const beeQuestions=data.texts.find(t=>t.textId===bees.id).records.flatMap(r=>r.drafts);
 assert.ok(beeQuestions.some(d=>d.question==='Metne göre besin bulan arı haber vermek için nereye dönmekte ve dansını nerede yapmaktadır?'&&d.criteria.length===2));
 assert.ok(beeQuestions.some(d=>d.question==='Metne göre arı hangi durumda daire çizerek, hangi durumda kuyruk sallayarak dans etmektedir?'&&d.criteria.length===2));
 const ant=texts.find(t=>t.title==='Karınca ile Güvercin');
 assert.equal(surfaceMeaningQuestion(ant,task('b',5)).supported,false,'Örtük fabl dersi açık ana düşünce sayılmaz.');
 assert.equal(surfaceMeaningQuestion(ant,task('b',2)).supported,false,'Davranıştan görüş çıkarılmaz.');
 assert.equal(surfaceMeaningQuestion(ant,task('b',3)).supported,false,'Olay sırası yönerge değildir.');
 assert.ok(data.texts.every(t=>t.records.find(r=>r.taskId===task('a',5)).status==='needs-material'));
 const leaves=texts.find(t=>t.id==='maarif-local-text-v1-B001');
 const version=data.blueprintVersion;data.blueprintVersion='old-blueprint';
 try{assert.equal(surfaceMeaningReview(leaves).entry,null);assert.equal(surfaceMeaningReview(leaves).stale,true);assert.equal(surfaceMeaningQuestion(leaves,task('b',1)).supported,false);}finally{data.blueprintVersion=version;}
 assert.equal(surfaceMeaningQuestion(leaves,task('b',1)).answer,'Klorofil');
 assert.equal(surfaceMeaningDrafts(leaves,task('b',1)).length,1,'Tek tanımdan yapay olarak ikinci soru türetilmez.');
 assert.equal(surfaceMeaningDrafts(leaves,task('a',1)).length,2,'Aynı kurguda yer–zamanı bulma ve bağlamdaki olayı bulma seçenekleri korunur.');
 const delta=texts.find(t=>t.id==='maarif-local-text-v1-B014');
 assert.equal(surfaceMeaningQuestion(delta,task('b',1)).supported,false,'Coğrafi yer adı, genel kavram tanımı sayılmaz.');
 const seed=texts.find(t=>t.id==='maarif-local-text-v1-B010');
 assert.equal(surfaceMeaningQuestion(seed,task('b',3)).answer,'Tarih, Gördüklerim ve Yaptıklarım.');
 const candidates=surfaceMeaningDrafts(seed,task('b',3));assert.equal(candidates.length,3);
 const selected=surfaceMeaningQuestion(seed,task('b',3),'short-open','standard',candidates[2].id);assert.equal(selected.prompt,candidates[2].question);
 const prepared=[{text:candidates[0].question,sharedPassage:{id:seed.id,text:seed.text}}];
 assert.deepEqual(unpreparedSurfaceMeaningDrafts(seed,task('b',3),prepared).map(d=>d.id),candidates.slice(1).map(d=>d.id));
 assert.deepEqual(unpreparedSurfaceMeaningDrafts(seed,task('b',3),candidates.map(d=>({text:d.question,sharedPassage:{id:seed.id,text:seed.text}}))),[]);
 assert.equal(unpreparedSurfaceMeaningDrafts(seed,task('b',3),[{...prepared[0],text:'  '+prepared[0].text.replaceAll(' ','  ')+'  '}]).length,2,'Aynı soru boşluk farkıyla yeniden eklenmez.');
 assert.equal(unpreparedSurfaceMeaningDrafts(seed,task('b',3),[{...prepared[0],sharedPassage:{id:'different',text:'Başka kaynak gövdesi'}}]).length,3,'Başka metnin sorusu bu metnin adayını engellemez.');
 assert.equal(surfaceMeaningQuestion(seed,task('b',3),'short-open','standard','unknown-id').supported,false);
 assert.equal(surfaceMeaningQuestion(leaves,task('b',1),'short-open','standard',candidates[0].id).supported,false,'Başka metin/kurgu adayı yerine ilk soru sessizce seçilmez.');
 assert.equal(surfaceMeaningDrafts({...seed,text:seed.text+' Gövde değişti.'},task('b',3)).length,0);
 const seedPool=produced.filter(q=>q.readingTextId===seed.id&&q.taskTemplateIds.includes(task('b',3)));
 const examQuestions=randomScenarioQuestions(seedPool.map(q=>({...q,approved:true})),{requirements:[{outcome:'T.O.5.6',count:3}]},()=>0);
 assert.equal(examQuestions.length,3,'Aynı metin ve kurgudaki üç ayrı soru birlikte seçilebilir.');
 assert.equal(new Set(examQuestions.map(q=>q.id)).size,3);
 assert.ok(examQuestions.every(q=>q.sharedPassage.id===seed.id&&q.sharedPassage.text===seed.text),'Ortak metin kimliği ve gövdesi korunur.');
 assert.ok(produced.every(q=>q.approved===false),'Taslaklar otomatik öğretmen onayı almaz.');
 assert.equal(surfaceMeaningQuestion({...leaves,id:'new-text'},task('b',1)).supported,false,'Aynı gövdeyle yeni metin otomatik onaylanmaz.');
 console.log(`61 metin, 610 karar, ${drafts} soru, sıfır model çağrısı; menü, kaynak sürümü, puanlama ve yanlış kurgu sınırları doğrulandı.`);
})().catch(error=>{console.error(error);process.exitCode=1;});
