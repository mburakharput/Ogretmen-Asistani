const fs=require('fs'),assert=require('node:assert/strict'),crypto=require('node:crypto'),ts=require('typescript');
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,f);
const base='../app/sinavlar/',poems=require(base+'hece-poetry-texts.json');
const {preparedReadingTexts:bank,missingPreparedTexts}=require(base+'prepared-reading-texts.ts'),{readingTextError}=require(base+'reading-bank.ts');
const {readingQuestionMenu}=require(base+'reading-question-menu.ts'),{directInformationCandidates}=require(base+'direct-information-review.ts');
const {reviewedLiteracyQuestionReview:review}=require(base+'reviewed-literacy-questions.ts');
assert.equal(poems.length,5);assert.equal(bank.length,66);assert.equal(bank.filter(t=>t.genre==='poem').length,11);
const oldBank=bank.filter(t=>!poems.some(p=>p.id===t.id));assert.equal(oldBank.length,61);assert.equal(missingPreparedTexts(oldBank).length,5);assert.equal(missingPreparedTexts(bank).length,0);
const titles=oldBank.map(p=>({...p,title:'Kişisel başlık '+p.id}));assert.equal(missingPreparedTexts(titles).length,5);
assert.ok(!bank.some(p=>p.id==='hece-poetry-2026-10-17-cocuk-dualari'));
const {reviewFolkloreStore}=require(base+'folklore-editorial-review.ts'),{emptyStore}=require(base+'model.ts');
const retired={...poems[0],id:'hece-poetry-2026-10-17-cocuk-dualari',title:'Değiştirilmiş başlık'},personal={...poems[0],id:'personal-poem',title:'Çocuk Duaları'};
const previous={...emptyStore(),passages:[poems[0],personal,retired]},updated=reviewFolkloreStore(previous);
assert.notEqual(updated,previous);assert.deepEqual(updated.passages,[poems[0],personal]);assert.equal(updated.questions,previous.questions);assert.equal(updated.exams,previous.exams);assert.equal(reviewFolkloreStore(updated),updated);
assert.deepEqual(reviewFolkloreStore({...emptyStore(),passages:[retired]}).passages,[]);
for(const p of poems){assert.equal(readingTextError(p),'');assert.ok(p.preparationNotes.vocabulary.length>=5);const stanzas=p.text.split('\n\n').map(s=>s.split('\n'));assert.ok(stanzas.length>=2);assert.ok(stanzas.every(s=>s.length===4));assert.ok(stanzas.flat().every(l=>(l.match(/[aeıioöuüâîûAEIİOÖUÜÂÎÛ]/g)||[]).length===p.poetryReview.meter));assert.equal(crypto.createHash('sha256').update(p.text).digest('hex'),p.poetryReview.sha256);
 for(const w of p.poetryReview.vocabulary)assert.ok(p.text.includes(w.surface));
 const menu=readingQuestionMenu(p);for(const task of ['T.O.5.17/a/K01','T.O.5.20/b/K04']){const id='reviewed-reading:approved-2026-10-17:'+task;assert.equal(menu.find(r=>r.task.template.id===id).canPrepare,true);assert.equal(review({...p,text:p.text+'!'},id).status,'failed');}
 assert.equal(menu.find(r=>r.task.template.id.endsWith('T.O.5.15/a/K01')).status,'pending');assert.equal(directInformationCandidates(p,'reviewed-reading:approved-2026-10-17:T.O.5.6/b/K01').length,0);
}
console.log('Five source-bound poetry additions; every new selection has 2+ stanzas, consistent syllables, 5+ vocabulary targets, structure/grouped-word tasks; other tasks stay pending. Existing 61 texts preserved.');
