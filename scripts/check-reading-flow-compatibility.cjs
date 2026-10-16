const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText,f);
const {preparedReadingTexts:bank}=require('../app/sinavlar/prepared-reading-texts.ts');
const revisions=require('../app/sinavlar/bank-flow-revisions.json');
const science=require('../app/sinavlar/science-reading-texts.json');
const process=require('../app/sinavlar/reading-process-question-data.json'),surface=require('../app/sinavlar/surface-meaning-reviews.json');
const {readingQuestionMenu}=require('../app/sinavlar/reading-question-menu.ts');
const {recordedReadingSelection,selectionDrafts}=require('../app/sinavlar/recorded-reading-drafts.ts');
const {processReadingReview,validProcessReadingPacket}=require('../app/sinavlar/reading-process-questions.ts');
const {surfaceMeaningReview}=require('../app/sinavlar/surface-meaning-review.ts');
const {paperTaskEligible}=require('../app/sinavlar/question-task-adaptation.ts');
const {assertReviewedSource,revisionFor}=require('./reviewed-source-transition.cjs');
const targetIds=new Set([...revisions.map(r=>r.id),...science.map(t=>t.id)]);
const counts=[];let total=0;
for(const text of bank.filter(t=>targetIds.has(t.id))){
 const entry=processReadingReview(text).entry,s=surfaceMeaningReview(text).entry;assert.ok(entry&&s);
 assert.equal(entry.sourceText,text.text);assert.equal(s.sourceText,text.text);
 assert.equal(entry.sourceHash,crypto.createHash('sha256').update(text.text).digest('hex'));assert.equal(s.sourceHash,entry.sourceHash);
 const menu=readingQuestionMenu(text);let questions=0;
 for(const option of menu.filter(o=>o.canPrepare)){
  const selection=recordedReadingSelection({passage:text,year:'2026–2027',taskId:option.task.template.id,taskName:option.task.template.description,skillId:option.skill.id,questionType:'short-open',variationId:'standard'});
  assert.deepEqual(selection.issues,[]);assert.equal(selection.drafts.length,option.candidateCount);
  for(const d of selection.drafts){
   questions++;assert.ok(paperTaskEligible(d.question));assert.ok(!/\[[^\]]*\]|eşleştiriniz/u.test(d.question.text));
   const revision=revisions.find(r=>r.id===text.id);
   if(revision&&d.question.readingTaskPacket){
    const stale={...d.question,id:'old-source-question',readingTaskPacket:{...d.question.readingTaskPacket,sourceText:revision.previousText}};
    assert.equal(validProcessReadingPacket(stale),false);
    assert.equal(selectionDrafts([d],[],[stale])[0].question,d.question,'Aynı başlık veya kısa bölüm, eski kaynak paketini yeni önizlemenin yerine geçirmez.');
    const current={...d.question,approved:true};assert.equal(selectionDrafts([d],[],[stale,current])[0].question,current,'Eski kayıt önde olsa da güncel kayıt bulunur.');
   }
  }
 }
 const revision=revisions.find(r=>r.id===text.id);
 if(revision){
  assert.equal(processReadingReview({...text,text:revision.previousText}).entry,null);assert.equal(surfaceMeaningReview({...text,text:revision.previousText}).entry,null);
  for(const r of s.records)for(const d of r.drafts){const oldId='surface-'+crypto.createHash('sha256').update(text.id+'|'+r.taskId+'|'+d.question).digest('hex').slice(0,16);assert.notEqual(d.id,oldId,'Yeni gövde aynı soru kimliğiyle eski kayda takılmaz.');}
 }
 for(const changed of [{...text,text:text.text+' Bilinmeyen değişiklik.'},{...text,id:'unreviewed-id'},{...text,grade:6},{...text,image:{changed:true}}])assert.equal(revisionFor(changed,process.blueprintVersion),null);
 assert.throws(()=>assertReviewedSource({...entry,sourceText:'İncelenmemiş eski sürüm'},text,process.blueprintVersion));
 const group=entry.records.find(r=>r.taskId==='reviewed-reading:T.O.5.20:b:1');assert.ok(group.drafts.some(d=>d.layout?.kind==='definition-words'));assert.ok(group.drafts.some(d=>d.layout?.kind==='word-meanings'));
 if(text.id.startsWith('science-reading-')){
  for(const outcome of ['T.O.5.1','T.O.5.3','T.O.5.4','T.O.5.5','T.O.5.6','T.O.5.20'])assert.ok(menu.some(o=>o.skill.outcomeCode===outcome&&o.canPrepare),text.title+' '+outcome);
  assert.equal(entry.records.filter(r=>r.component==='T.O.5.20/a').length,5);
  for(const n of [3,4,5]){const row=entry.records.find(r=>r.taskId==='reviewed-reading:T.O.5.20:b:'+n);assert.equal(row.status,'unsupported');assert.equal(row.drafts.length,0);}
 }
 counts.push({id:text.id,title:text.title,questions});total+=questions;
}
const tree=process.texts.find(t=>t.textId==='turkish-myth-uygur-tree-v1');assert.ok(!tree.records.filter(r=>r.component.startsWith('T.O.5.5/')).flatMap(r=>r.drafts).some(d=>d.question.includes('hükümdarı')));
const beak=process.texts.find(t=>t.textId==='maarif-local-text-v1-B005');assert.ok(!beak.sourceVocabulary.includes('engel'));assert.ok(beak.records.filter(r=>r.component==='T.O.5.20/b').flatMap(r=>r.drafts).every(d=>!d.vocabularyWords.some(w=>w.word==='engel')));
assert.equal(process.texts.length,61);assert.equal(surface.texts.length,61);
// The review records are exact allowlists; arbitrary new bank entries remain closed.
const unknown={...science[0],id:'another-new-science-text'};assert.ok(readingQuestionMenu(unknown).every(o=>!o.canPrepare));
fs.writeFileSync('docs/metin-surumu-soru-uygunluk-sonuclari.json',JSON.stringify({date:'2026-10-16',reviewedTexts:counts.length,totalQuestions:total,texts:counts},null,2)+'\n');
console.log(`${revisions.length} düzeltilen ve ${science.length} yeni metin; ${total} soru adayı, yeni kaynak kimlikleri, dört bilim metninde altı çıktı, eksik ipucu/çıkarılan sözcük ve bilinmeyen kaynak engelleri doğrulandı.`);
