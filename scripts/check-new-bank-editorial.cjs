const fs=require('node:fs'),assert=require('node:assert/strict'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
const {preparedReadingTexts}=require('../app/sinavlar/prepared-reading-texts.ts');
const {reviewFolkloreStore,canonicalReadingSubtype}=require('../app/sinavlar/folklore-editorial-review.ts');
const {readingTextError}=require('../app/sinavlar/reading-bank.ts');
const patches=require('../app/sinavlar/folklore-editorial-patches.json');
const catalog=require('../app/sinavlar/meb-2026-grade5-official-catalog.json');
const componentIds=new Set(catalog.officialLayers.outcomes.flatMap(o=>o.processComponents.map(c=>c.id)));
const ids=['maarif-local-history-v1-O001','maarif-local-history-v1-O002','maarif-local-history-v1-O003','maarif-local-folktale-v1-O001','maarif-local-folktale-v1-O002','maarif-local-folktale-v1-O003','maarif-local-text-v1-O017','maarif-local-text-v1-B013','maarif-local-text-v1-B014','maarif-local-turkish-v1-S003','maarif-local-turkish-v1-S004','maarif-local-turkish-v1-S005'];
assert.equal(new Set(preparedReadingTexts.map(t=>t.id)).size,preparedReadingTexts.length);
for(const id of ids){
 const target=preparedReadingTexts.find(t=>t.id===id);assert.ok(target,id);assert.equal(readingTextError(target),'');
 assert.equal(target.preparationNotes.wordCount,target.text.trim().split(/\s+/u).length);assert.ok(target.preparationNotes.vocabulary.length>=5);assert.equal(target.preparationNotes.teacherApproved,false);
 assert.ok(!target.text.includes('\\n'));assert.ok(!target.text.includes('Fıkranın sonunda'));assert.ok(!target.text.includes('Fıkranın nükte noktası'));
 for(const c of target.preparationNotes.candidates)assert.ok(componentIds.has(c.component),c.component);
 for(const p of patches.filter(p=>p.id===id)){
  const saved={...target,text:p.previousText};const question={id:'existing-question',sharedPassage:{text:saved.text}};
  const store={version:1,passages:[saved],questions:[question],exams:[],scenarios:[]};const revised=reviewFolkloreStore(store);
  assert.equal(revised.passages[0].text,target.text);assert.equal(revised.passages[0].genre,target.genre);assert.equal(revised.passages[0].subtype,target.subtype);
  assert.deepEqual(revised.passages[0].preparationNotes,target.preparationNotes);assert.equal(revised.questions[0],question);assert.equal(reviewFolkloreStore(revised),revised);
  const manual={...saved,text:saved.text+' Öğretmen düzenlemesi.'};const preserved=reviewFolkloreStore({...store,passages:[manual]});assert.equal(preserved.passages[0].text,manual.text);assert.equal(preserved.questions[0],question);
 }
}
for(const [old,current] of [['Halk fıkrası','Fıkra'],['Halk masalı varyantı','Masal'],['Halk ninnisi','Şiir'],['Tarihî anekdot anlatısı','Öykü']])assert.equal(canonicalReadingSubtype(old),current);
console.log('12 yeni kayıt: kategori, metin biçimi, aday bileşenler, güncel notların eski kayda uygulanması, elle düzenlenen metin ve soru kopyalarını koruma doğrulandı.');
