const fs=require('node:fs'),assert=require('node:assert/strict'),ts=require('typescript');
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true,jsx:ts.JsxEmit.ReactJSX}}).outputText,f);
const React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const texts=require('./reviewed-reading-fixtures.cjs')('process');
const data=require('../app/sinavlar/reading-process-question-data.json');
const {recordedReadingSelection}=require('../app/sinavlar/recorded-reading-drafts.ts');
const {processReadingReview,validProcessReadingPacket}=require('../app/sinavlar/reading-process-questions.ts');
const {readingQuestionMenu}=require('../app/sinavlar/reading-question-menu.ts');
const {paperTaskEligible}=require('../app/sinavlar/question-task-adaptation.ts');
const {questionErrors,decodeStore}=require('../app/sinavlar/model.ts');
const {crossword,puzzleWord,puzzleError}=require('../app/sinavlar/question-puzzle.ts');
const Body=require('../app/sinavlar/QuestionBody.tsx').default;
let words=0,questions=0;const samples=[];
for(const text of texts){
 const entry=data.texts.find(t=>t.textId===text.id),sourceRow=entry.records.find(r=>r.taskId==='reviewed-reading:T.O.5.20:b:1');
 const rows=['definition-words','word-meanings','puzzle-rows','puzzle-columns','puzzle-crossword'].map(kind=>({...sourceRow,drafts:sourceRow.drafts.filter(d=>d.layout?.kind===kind)}));assert.equal(rows.length,5);
 assert.deepEqual(entry.sourceVocabulary,text.preparationNotes.vocabulary);words+=entry.sourceVocabulary.length;
 const menu=readingQuestionMenu(text);assert.ok(menu.find(o=>o.task.template.id===sourceRow.taskId).canPrepare);
 for(const [index,r]of rows.entries()){
  const seen=new Set(),selection=recordedReadingSelection({passage:text,year:'2026–2027',taskId:r.taskId,taskName:'Söz varlığı',skillId:'reviewed-reading-skill:T.O.5.20/b',questionType:'short-open',variationId:'standard'});
  assert.deepEqual(selection.issues,[]);const selected=selection.drafts.filter(d=>d.question.layout?.kind===r.drafts[0]?.layout.kind);assert.equal(selected.length,r.drafts.length);
  for(const [i,d]of r.drafts.entries()){
   questions++;const q=selected[i].question,items=d.vocabularyWords;assert.ok(items.length>=4&&items.length<=5);assert.equal(q.points,items.length*2);assert.ok(d.criteria.every(c=>c.points===2));
   assert.equal(q.readingTaskPacket.version,data.vocabularyGroupVersion);assert.deepEqual(questionErrors(q),[]);assert.ok(validProcessReadingPacket(q));assert.ok(paperTaskEligible(q));
   assert.equal(paperTaskEligible({...q,readingTaskPacket:{...q.readingTaskPacket,version:data.vocabularyVersion}}),false,'Eski tek sözcüklük b kaydı yeni grup incelemesi sayılmaz.');
   for(const w of items){assert.ok(entry.sourceVocabulary.includes(w.word));seen.add(w.word);assert.ok(text.text.toLocaleLowerCase('tr').includes(w.surface.toLocaleLowerCase('tr')));}
   const student=renderToStaticMarkup(React.createElement(Body,{question:q,text:q.text,number:1,lines:10,blank:true,printAnswers:false}));
   assert.ok(!student.includes('data-layout-error'));assert.ok(!student.includes('draft-answer-key'),'Öğrenci görünümüne cevap anahtarı sızmaz.');
   if(q.layout.puzzle){assert.equal(puzzleError(q.layout.puzzle),'');assert.ok(!/<td[^>]*>\s*[A-ZÇĞİÖŞÜ]\s*<\/td>/u.test(student),'Öğrenci karelerinde cevap harfi yok.');if(index===4){const grid=crossword(q.layout.puzzle);assert.ok(grid);assert.equal(grid.placements.length,items.length);}}
   else assert.equal(q.layout.entries.length,items.length);
   const teacher=renderToStaticMarkup(React.createElement(Body,{question:q,text:q.text,number:1,lines:10,blank:true,printAnswers:true}));assert.ok(teacher.includes('draft-answer-key'));
   const changed={...q,layout:{...q.layout,entries:q.layout.entries.length?['Başka sözcük']:[],puzzle:q.layout.puzzle?.map((p,i)=>i? p:{...p,answer:'BAŞKA'})}};assert.equal(paperTaskEligible(changed),false,'Kayıtlı ögeler kaynak paketinden bağımsız değiştirilemez.');
   samples.push(q);
  }
  if(index<4)assert.deepEqual([...seen].sort(),[...entry.sourceVocabulary].sort(),text.title+' bütün sözcükler bu biçimde sorulabilir.');
 }
 const changed={...text,preparationNotes:{...text.preparationNotes,vocabulary:[...text.preparationNotes.vocabulary,'yeni sözcük']}};
 assert.ok(processReadingReview(changed).vocabularyStale);assert.ok(readingQuestionMenu(changed).filter(o=>o.components.includes('T.O.5.20/b')).every(o=>!o.canPrepare));
 assert.equal(processReadingReview(changed).entry.records.filter(r=>r.component==='T.O.5.1/a').flatMap(r=>r.drafts).length,entry.records.filter(r=>r.component==='T.O.5.1/a').flatMap(r=>r.drafts).length,'Söz varlığı değişikliği diğer çıktıların incelemesini bozmaz.');
}
assert.equal(words,360);assert.equal(questions,551);assert.equal(puzzleWord('karargâh'),'KARARGAH');assert.equal(puzzleWord('tarihî'),'TARİHİ');assert.equal(puzzleWord('göç'),'GÖÇ');
const meaning=(id,word)=>data.texts.find(t=>t.textId.endsWith(id)).records.filter(r=>r.component==='T.O.5.20/b').flatMap(r=>r.drafts).flatMap(d=>d.vocabularyWords).find(w=>w.word===word).meaning;
assert.ok(meaning('S005','dün').includes('gece'));assert.ok(meaning('S001','balaban').includes('kuş'));assert.ok(!meaning('S001','kokuşlu').includes('kötü'));
assert.ok(meaning('N006','çalmak').includes('maya'));assert.ok(meaning('S002','aşırmak').includes('öte yanına'));assert.ok(!meaning('S002','aşırmak').includes('çalmak'));
const restored=decodeStore(JSON.stringify({version:1,questions:samples.slice(0,7),scenarios:[],exams:[],passages:[]}));assert.ok(restored.questions.every(paperTaskEligible));
console.log(`61 metin, ${words} sözcüğün tamamı, ${questions} grup sorusu; 4–5 öge, eşit puan, baskı/cevap ayrımı, Türkçe harfler, bulmaca ve kaynak koruması doğrulandı.`);
