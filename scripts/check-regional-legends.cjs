const fs=require('node:fs');const assert=require('node:assert/strict');const ts=require('typescript');
require.extensions['.ts']=(module,filename)=>module._compile(ts.transpileModule(fs.readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,filename);
const texts=require('../app/sinavlar/regional-legend-texts.json');const samples=require('../app/sinavlar/regional-legend-samples.json');
const previous=require('../app/sinavlar/regional-legend-previous-texts.json');
const {regionalLegendUpdates}=require('../app/sinavlar/prepared-reading-texts.ts');
assert.equal(regionalLegendUpdates(previous).length,3);
assert.equal(regionalLegendUpdates(texts).length,0);
assert.equal(regionalLegendUpdates([{...previous[0],text:previous[0].text+' Öğretmenin eklediği cümle.'}]).length,0);
const {readingTextError}=require('../app/sinavlar/reading-bank.ts');const {hasCurrentQuestionBinding}=require('../app/sinavlar/active-question-pool.ts');const {questionErrors}=require('../app/sinavlar/model.ts');const {questionTypeCatalog}=require('../app/sinavlar/outcome-skill-catalog.ts');
assert.equal(texts.length,3);assert.equal(samples.length,6);
for(const text of texts){assert.equal(readingTextError(text),'',text.id);assert.equal(text.genre,'story');assert.equal(text.subtype,'Efsane');assert.equal(text.preparationNotes.teacherApproved,false);assert.equal(text.preparationNotes.wordCount,text.text.split(/\s+/).filter(Boolean).length);assert.equal(samples.filter(s=>s.readingTextId===text.id).length,2);}
const format=questionTypeCatalog.find(t=>t.id==='short-open');
for(const sample of samples){const text=texts.find(t=>t.id===sample.readingTextId);assert.ok(text.text.includes(sample.evidence),sample.id);assert.equal(sample.criteria.reduce((n,c)=>n+c.points,0),10);assert.equal(sample.teacherApproved,false);
const q={id:sample.id,subject:'Türkçe',grade:5,program:'2026–2027',outcome:sample.outcome,skillIds:['reviewed-reading-skill:'+sample.componentId],taskTemplateIds:[sample.taskId],questionType:'short-open',expectedAnswerFormat:format.expectedAnswerFormat,text:sample.question,answer:sample.answer,rubric:sample.criteria[0].criterion+': 10 puan.',points:10,source:text.source,approved:false,sharedPassage:{id:text.id,text:text.text}};
assert.ok(hasCurrentQuestionBinding(q));assert.deepEqual(questionErrors(q),[]);}
console.log('3 metin ve 6 taslağın biçim, kaynak dayanağı ve güncel kurgu bağlantıları doğrulandı. Öğretmen onayı verilmedi.');
