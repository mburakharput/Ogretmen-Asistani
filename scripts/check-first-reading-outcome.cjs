const fs=require('node:fs'),assert=require('node:assert/strict'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
const {preparedReadingTexts}=require('../app/sinavlar/prepared-reading-texts.ts');
const {textBlueprintReview}=require('../app/sinavlar/reading-text-blueprint-review.ts');
const data=require('../app/sinavlar/reading-text-blueprint-reviews.json');
assert.equal(data.texts.length,57);assert.equal(data.texts.flatMap(t=>t.records).length,570);
for(const text of preparedReadingTexts){const review=textBlueprintReview(text);assert.ok(review.entry,text.title);assert.equal(review.entry.records.filter(r=>r.component==='T.O.5.1/a').length,5);assert.equal(review.entry.records.filter(r=>r.component==='T.O.5.1/b').length,5);assert.ok(review.entry.records.every(r=>r.status==='needs-material'&&r.missingRequirements.length&&r.question===null));}
const text=preparedReadingTexts[0];assert.ok(textBlueprintReview({...text,title:'Başlığım'}).entry);assert.equal(textBlueprintReview({...text,text:text.text+' Yeni ayrıntı.'}).entry,null);assert.equal(textBlueprintReview({...text,text:text.text+' Yeni ayrıntı.'}).stale,true);
const sample=require('../docs/ilk-okuma-ciktisi-ornek-paket.json');
assert.equal(sample.teacherApproved,false);for(const q of sample.questions)assert.equal(q.criteria.reduce((n,c)=>n+c.points,0),10);
for(const material of sample.materials)assert.equal(material.sourceText,preparedReadingTexts.find(t=>t.id===material.textId).text);
console.log('570 sürüme bağlı kayıt, 5+5 kurgu, başlık/gövde değişimi ve örnek paketin kaynak/puan kontrolleri geçti.');
