const fs=require('node:fs'),assert=require('node:assert/strict'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
const {readingTeacherExamplePack:pack,formatTeacherExampleForModel}=require('../app/sinavlar/reading-teacher-examples.ts');
const {readingBlueprints}=require('../app/sinavlar/reviewed-reading-catalog.ts');
const {formatReadingExampleBasedPilotExample}=require('../app/sinavlar/reading-example-pilot.ts');
assert.equal(pack.componentId,'T.O.5.13/b');assert.equal(pack.teacherApproved,false);assert.equal(pack.status,'teacher-review-pending');
const tasks=readingBlueprints.filter(r=>r.componentId===pack.componentId).map(r=>r.id).sort();
assert.deepEqual(pack.records.map(r=>r.taskId).sort(),tasks);
const teachingTexts=new Set(pack.records.flatMap(r=>[r.positive.passageText,r.negative.passageText]));
const evaluationTexts=new Set();const evaluationIds=new Set();
for(const r of pack.records){
 const p=r.positive;assert.equal(p.maxPoints,10);assert.equal(p.scoringCriteria.reduce((n,c)=>n+c.points,0),p.maxPoints);
 assert.ok(p.question.trim());assert.ok(p.answer.trim());assert.ok(p.acceptedAnswers.length>=2);
 for(const quote of p.evidence)assert.ok(quote.length>=8&&p.passageText.includes(quote),r.taskId+' '+quote);
 assert.equal(r.negative.expectedSupported,false);assert.ok(r.negative.reason);assert.ok(r.negative.whyInvalid);
 assert.ok(p.answerExamples.some(e=>e.classification==='full'));assert.ok(p.answerExamples.some(e=>e.classification==='partial'));assert.ok(p.answerExamples.some(e=>e.classification==='incorrect'));
 for(const e of p.answerExamples){assert.ok(e.answer&&e.reason);assert.ok(Number.isInteger(e.points));if(e.classification==='full')assert.equal(e.points,p.maxPoints);else if(e.classification==='incorrect')assert.equal(e.points,0);else assert.ok(e.points>0&&e.points<p.maxPoints);}
 assert.equal(formatTeacherExampleForModel(r.taskId),'','Onaysız paket normal isteme girmemeli');
 const teaching=formatTeacherExampleForModel(r.taskId,{includeDraft:true});const parsed=JSON.parse(teaching);
 assert.ok(!('evaluation' in parsed));assert.ok(!('expectedRelation' in parsed));assert.equal(parsed.teacherApproved,false);
 assert.ok(!formatReadingExampleBasedPilotExample(r.taskId).includes(pack.version),'Normal akışta eski örnek, taslak onayını atlamamalı');
 assert.equal(r.evaluation.length,2);assert.ok(r.evaluation.some(e=>e.expectedSupported));assert.ok(r.evaluation.some(e=>!e.expectedSupported));
 for(const e of r.evaluation){
  assert.ok(!teachingTexts.has(e.passageText),'Öğretim/sınama metni karıştı');assert.ok(!evaluationTexts.has(e.passageText));assert.ok(!evaluationIds.has(e.id));evaluationTexts.add(e.passageText);evaluationIds.add(e.id);
  assert.ok(!teaching.includes(e.passageText),'Sınama metni modele sızdı');
  if(e.expectedSupported){assert.ok(e.evidence.length);for(const quote of e.evidence)assert.ok(quote.length>=8&&e.passageText.includes(quote),e.id+' '+quote);}else assert.deepEqual(e.evidence,[]);
 }
}
assert.equal(formatTeacherExampleForModel('unknown-task',{includeDraft:true}),'');
console.log('5 kurgu, 10 öğretim metni, 20 puanlı cevap örneği ve 10 ayrı sınama metni doğrulandı. Öğretmen onayı yok; sınama verisi istemlere alınmıyor.');
