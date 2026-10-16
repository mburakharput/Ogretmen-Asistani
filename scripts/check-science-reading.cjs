const fs=require('node:fs'),assert=require('node:assert/strict'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
const added=require('../app/sinavlar/science-reading-texts.json');
const {preparedReadingTexts,missingPreparedTexts}=require('../app/sinavlar/prepared-reading-texts.ts');
const {readingTextError}=require('../app/sinavlar/reading-bank.ts');
const {decodeStore,emptyStore}=require('../app/sinavlar/model.ts');
const {readingQuestionMenu}=require('../app/sinavlar/reading-question-menu.ts');
const {readingReviewCount,applyReadingReview}=require('../app/sinavlar/reading-review.ts');
const previous=require('../app/sinavlar/science-reading-previous-texts.json');
const catalog=require('../app/sinavlar/meb-2026-grade5-official-catalog.json');
const components=new Set(catalog.officialLayers.outcomes.flatMap(o=>o.processComponents.map(c=>c.id)));
const forms={owl:['avına','esnek','aralıklı','kadifemsi','akımları','dağılmasına'],tardigrade:['yosun','pençeli','nemli','faaliyetleri','kriptobiyoz','mikroskop'], 'cloud-forest':['gövdeden','sisli','nemlidir','yüzeyi','algılayıcılar','ölçümler'],colour:['hücrelerde','pigment','keselerin','lifleri','yansıtılma','işleyiş']};
assert.equal(added.length,4);assert.equal(new Set(preparedReadingTexts.map(t=>t.id)).size,preparedReadingTexts.length);
for(const text of added){
 const notes=text.preparationNotes;assert.equal(readingTextError(text),'');assert.ok(preparedReadingTexts.some(t=>t.id===text.id));
 assert.equal(text.genre,'information');assert.equal(text.subtype,'Makale');assert.equal(text.grade,5);
 assert.equal(notes.wordCount,text.text.trim().split(/\s+/u).length);assert.ok(notes.wordCount>=100&&notes.wordCount<=160);
 assert.equal(text.text.split('\n\n').length,3);assert.ok(!text.text.includes('\\n'));assert.equal(notes.teacherApproved,false);
 assert.ok(notes.sourceUrl.startsWith('https://bilimgenc.tubitak.gov.tr/makale/'));assert.ok(text.source.includes(notes.sourceUrl));assert.ok(notes.sourceInspection.includes('doğrudan incelendi'));
 assert.ok(notes.vocabulary.length>=5);const key=text.id.slice('science-reading-2026-10-16-'.length);assert.equal(forms[key].length,notes.vocabulary.length);
 for(const form of forms[key])assert.ok(text.text.toLocaleLowerCase('tr').includes(form.toLocaleLowerCase('tr')),text.title+': '+form);
 for(const c of notes.candidates){assert.ok(components.has(c.component));assert.ok(text.text.includes(c.evidence),text.title+': '+c.component);}
 assert.ok(notes.candidates.some(c=>c.component==='T.O.5.6/b'));assert.ok(notes.candidates.some(c=>c.component==='T.O.5.20/b'));
 const menu=readingQuestionMenu(text);assert.ok(menu.length);assert.ok(menu.some(o=>o.canPrepare),'Yeni metinde incelenmiş sorular açılır.');
 const altered=readingQuestionMenu({...text,text:text.text+' Yeni bir cümle.'});assert.ok(altered.every(o=>!o.canPrepare),'Kaynak değişikliği aday notuyla onaylanmaz.');
 const renamed={...text,title:'Öğretmenin seçtiği başlık'};assert.equal(missingPreparedTexts([renamed]).some(t=>t.id===text.id),false);
 const copy={...text,id:'teacher-copy'};assert.equal(missingPreparedTexts([copy]).some(t=>t.id===text.id),false,'Aynı metin ikinci kez eklenmez.');
 const saved={...text,title:'Öğretmenin başlığı',text:previous.find(p=>p.id===text.id).text};
 assert.equal(readingReviewCount([saved]),1);
 const revised=applyReadingReview([saved])[0];assert.equal(revised.title,saved.title);assert.equal(revised.id,saved.id);assert.equal(revised.text,text.text);assert.deepEqual(revised.preparationNotes,notes);assert.equal(readingReviewCount([revised]),0);
 const edited={...saved,text:saved.text+' Öğretmenin kendi eklediği cümle.'};assert.equal(applyReadingReview([edited])[0],edited,'Öğretmenin değiştirdiği gövde korunur.');
 assert.ok(!/Mikroskop,|araçlara algılayıcı denir|türbülans denir/u.test(text.text),'Yan araç ve terim tanımları metnin akışını bölmez.');
}
const old=preparedReadingTexts.filter(t=>!added.some(n=>n.id===t.id));assert.equal(old.length,57);assert.deepEqual(missingPreparedTexts(old).map(t=>t.id),added.map(t=>t.id));assert.equal(missingPreparedTexts(preparedReadingTexts).length,0);
const restored=decodeStore(JSON.stringify({...emptyStore(),passages:added}));assert.deepEqual(restored.passages,added);
console.log('4 bilim metni: kaynak, kısa anlatım, söz varlığı, güncel dayanaklar, akışı bölen tanımların çıkarılması, eski kayıt güncellemesi ve kişisel başlık/gövde koruması doğrulandı.');
