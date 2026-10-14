const fs=require('node:fs'),assert=require('node:assert/strict'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
const {preparedReadingTexts}=require('../app/sinavlar/prepared-reading-texts.ts');
const {firstReadingOutcomePackages,availableFirstReadingPackages,relatedFirstReadingPackages}=require('../app/sinavlar/first-reading-outcome-packages.ts');
assert.equal(firstReadingOutcomePackages.length,5);const tasks=firstReadingOutcomePackages.flatMap(p=>p.questions.map(q=>q.taskId));assert.equal(new Set(tasks).size,10);
for(const p of firstReadingOutcomePackages){assert.equal(p.teacherApproved,false);assert.equal(p.questions.length,2);for(const q of p.questions){assert.ok(q.question&&q.answer&&q.wrongExamples.length);assert.equal(q.criteria.reduce((n,c)=>n+c.points,0),10);}for(const m of p.materials)if(m.textId)assert.equal(m.sourceText,preparedReadingTexts.find(t=>t.id===m.textId).text);}
assert.equal(availableFirstReadingPackages(preparedReadingTexts).length,5);
const leaf=preparedReadingTexts.find(t=>t.id==='maarif-local-text-v1-B001');assert.equal(relatedFirstReadingPackages({...leaf,title:'Başlığım'}).length,2);assert.equal(relatedFirstReadingPackages({...leaf,text:leaf.text+' Ek.'}).length,0);
const changed=preparedReadingTexts.map(t=>t.id===leaf.id?{...t,text:t.text+' Ek.'}:t);assert.equal(availableFirstReadingPackages(changed).length,3);
const period=firstReadingOutcomePackages.find(p=>p.id==='reading-selection-period-v1');assert.ok(period.materials.every(m=>m.origin==='teacher-scenario'));
console.log('Beş paket, on kurgu, kaynak değişimi, alternatifler ve puan toplamları kontrol edildi.');
