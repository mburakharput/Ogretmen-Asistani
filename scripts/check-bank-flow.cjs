const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText,f);
const {preparedReadingTexts}=require('../app/sinavlar/prepared-reading-texts.ts');
const revisions=require('../app/sinavlar/bank-flow-revisions.json'),audit=require('../app/sinavlar/bank-flow-audit.json');
const originalProcess=require('../app/sinavlar/reading-process-question-data.json');
const {applyReadingReview,readingReviewCount}=require('../app/sinavlar/reading-review.ts');
const {applyBankFlowReview}=require('../app/sinavlar/bank-flow-review.ts');
const {readingTextError}=require('../app/sinavlar/reading-bank.ts');
const {processReadingReview}=require('../app/sinavlar/reading-process-questions.ts');
const {surfaceMeaningReview}=require('../app/sinavlar/surface-meaning-review.ts');
const {readingQuestionMenu}=require('../app/sinavlar/reading-question-menu.ts');
const {emptyStore,decodeStore}=require('../app/sinavlar/model.ts');
assert.equal(preparedReadingTexts.length,61);assert.equal(audit.records.length,61);assert.equal(revisions.length,10);
assert.equal(new Set(audit.records.map(r=>r.id)).size,audit.records.length);
for(const text of preparedReadingTexts){
 const row=audit.records.find(r=>r.id===text.id);assert.ok(row&&row.reason.length>20,text.title);
 assert.equal(row.textHash,crypto.createHash('sha256').update(text.text).digest('hex'));assert.equal(row.wordCount,text.text.trim().split(/\s+/u).length);
 assert.equal(readingTextError(text),'');assert.ok(text.preparationNotes.vocabulary.length>=5);
 const p=revisions.find(p=>p.id===text.id);
 if(!p){
  const old=originalProcess.texts.find(r=>r.textId===text.id);if(old)assert.equal(text.text,old.sourceText,'Korundu kararı olan kaynak gerçekten değişmemiş.');
  continue;
 }
 assert.equal(row.status,'revised');assert.equal(text.text,p.text);assert.equal(p.preparationNotes.wordCount,row.wordCount);assert.equal(p.preparationNotes.teacherApproved,false);
 for(const e of p.vocabularyEvidence)assert.ok(text.text.toLocaleLowerCase('tr').includes(e.form.toLocaleLowerCase('tr')));assert.deepEqual(p.vocabularyEvidence.map(e=>e.word),text.preparationNotes.vocabulary);
 for(const c of text.preparationNotes.candidates)assert.ok(text.text.includes(c.evidence));
 const saved={...text,title:'Kişisel başlık',text:p.previousText};assert.equal(readingReviewCount([saved]),1);
 const revised=applyReadingReview([saved])[0];assert.equal(revised.title,saved.title);assert.equal(revised.id,saved.id);assert.equal(revised.text,text.text);assert.equal(readingReviewCount([revised]),0);
 const custom={...saved,text:saved.text+' Öğretmenin kişisel eklemesi.'};assert.equal(applyBankFlowReview(custom),custom);assert.equal(applyReadingReview([custom])[0],custom);
 assert.ok(processReadingReview(text).entry);assert.ok(surfaceMeaningReview(text).entry,'Yeni gövde için inceleme tamamlandı.');
 assert.equal(processReadingReview({...text,text:p.previousText}).entry,null,'Eski gövde yeni inceleme gibi açılmaz.');
 assert.equal(surfaceMeaningReview({...text,text:p.previousText}).entry,null);
 assert.ok(readingQuestionMenu(text).some(r=>r.canPrepare));
 assert.equal(originalProcess.texts.find(t=>t.textId===text.id).sourceText,p.text);
}
const salt=preparedReadingTexts.find(t=>t.id==='maarif-local-turkish-v1-O015');assert.ok(salt.text.includes('sarılmışlar'));assert.ok(salt.text.includes('Tuz kadar seven kardeşiniz'));assert.ok(!salt.text.includes('tuzsuz yemek'),'Farklı varyantın sonu eklenmez.');
const poems=preparedReadingTexts.filter(t=>t.genre==='poem');assert.equal(poems.length,6);assert.ok(poems.every(t=>audit.records.find(r=>r.id===t.id).status==='retained'));
assert.deepEqual(decodeStore(JSON.stringify({...emptyStore(),passages:preparedReadingTexts})).passages,preparedReadingTexts);
console.log('61 metnin ayrı inceleme kaydı, 10 düzeltme, 6 özgün şiir, söz varlığı, güvenli kayıt güncellemesi ve değişen kaynakta eski soruyu engelleme doğrulandı.');
