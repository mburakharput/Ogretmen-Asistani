const fs=require('node:fs'),assert=require('node:assert/strict'),ts=require('typescript'),crypto=require('node:crypto');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
const {preparedReadingTexts}=require('../app/sinavlar/prepared-reading-texts.ts');
const {readingStrategyReview,availableReadingStrategyPackages}=require('../app/sinavlar/reading-strategy-review.ts');
const reviews=require('../app/sinavlar/reading-strategy-text-reviews.json'),packages=require('../app/sinavlar/reading-strategy-packages.json').packages;
assert.equal(reviews.texts.length,57);assert.equal(reviews.texts.flatMap(t=>t.records).length,570);assert.equal(packages.length,10);assert.equal(new Set(packages.map(p=>p.taskId)).size,10);
for(const t of preparedReadingTexts){const r=readingStrategyReview(t).entry;assert.ok(r,t.title);assert.equal(r.sourceHash,crypto.createHash('sha256').update(t.text).digest('hex'));assert.equal(r.records.filter(c=>c.component==='T.O.5.3/a').length,5);assert.equal(r.records.filter(c=>c.component==='T.O.5.3/b').length,5);}
for(const p of packages){assert.equal(p.teacherApproved,false);assert.equal(p.criteria.reduce((n,c)=>n+c.points,0),10);assert.ok(p.acceptedAlternatives.length&&p.wrongExamples.length);for(const m of p.materials)assert.equal(m.sourceText,preparedReadingTexts.find(t=>t.id===m.textId).text);}
assert.equal(availableReadingStrategyPackages(preparedReadingTexts).length,10);
const first=preparedReadingTexts[0];assert.ok(readingStrategyReview({...first,title:'Benim başlığım'}).entry);assert.equal(readingStrategyReview({...first,text:first.text+' Yeni gövde.'}).entry,null);
const poem=preparedReadingTexts.find(t=>t.id==='maarif-local-turkish-v1-S001');assert.equal(readingStrategyReview(poem).entry.records.find(r=>r.taskId.endsWith(':b:5')).status,'unsupported');
const narrativePoem=preparedReadingTexts.find(t=>t.id==='maarif-local-turkish-v1-S002');assert.equal(readingStrategyReview(narrativePoem).entry.records.find(r=>r.taskId.endsWith(':b:5')).status,'needs-material');
const b5=packages.find(p=>p.taskId.endsWith(':b:5'));assert.equal(b5.materials[0].displayText,b5.materials[0].sourceText.split('\n\n')[0]);assert.ok(!b5.materials[0].displayText.includes('avcı'));
console.log('T.O.5.3: 570 eşleşme, 10 paket, kaynak sürümleri, puan toplamları ve gizli devam bölümü kontrolleri geçti.');
