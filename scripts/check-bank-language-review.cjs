const fs=require('node:fs'),assert=require('node:assert/strict'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
const {preparedReadingTexts}=require('../app/sinavlar/prepared-reading-texts.ts');
const {reviewFolkloreTexts,reviewFolkloreStore}=require('../app/sinavlar/folklore-editorial-review.ts');
const {readingTextError}=require('../app/sinavlar/reading-bank.ts');
const patches=require('../app/sinavlar/folklore-editorial-patches.json'),revisions={...require('../app/sinavlar/bank-language-revisions.json'),...require('../app/sinavlar/fable-language-revisions.json'),...require('../app/sinavlar/koroglu-language-revision.json')};
const audit=require('../docs/metin-havuzu-dil-incelemesi.json');
assert.equal(preparedReadingTexts.length,57);assert.equal(audit.texts.length,57);
for(const text of preparedReadingTexts){assert.equal(readingTextError(text),'',text.title);assert.ok(text.preparationNotes.vocabulary.length>=5,text.title);assert.ok(!text.text.includes('..'),text.title);if(revisions[text.id]){assert.equal(text.text,revisions[text.id].text);assert.equal(text.preparationNotes.wordCount,text.text.trim().split(/\s+/u).length);assert.equal(text.preparationNotes.candidates.length,0);}}
const target=preparedReadingTexts.find(t=>t.id==='maarif-local-text-v1-O001');
const old=patches.find(p=>p.id===target.id&&p.text===target.text);
const saved={...target,title:'Benim verdiğim başlık',text:old.previousText};
const migrated=reviewFolkloreTexts([saved])[0];assert.equal(migrated.title,saved.title);assert.equal(migrated.text,target.text);
const custom={...saved,text:saved.text+' Elle eklediğim cümle.'};assert.equal(reviewFolkloreTexts([custom])[0].text,custom.text);
assert.deepEqual(reviewFolkloreTexts([migrated])[0],migrated);
const snapshot={sharedPassage:{text:saved.text}};const store={passages:[saved],questions:[snapshot]};assert.equal(reviewFolkloreStore(store).questions[0].sharedPassage.text,saved.text);
console.log('57 metin, söz varlığı, eski adayları sıfırlama, özel başlık, elle değişen gövde ve soru kopyası koruma kontrolleri geçti.');
