const fs=require('node:fs'),assert=require('node:assert/strict'),ts=require('typescript');
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,f);
const data=require('../app/sinavlar/scenario-paper-preview-data.json');
const {questionErrors,scenarioErrors,examErrors}=require('../app/sinavlar/model.ts');
assert.equal(data.complete,true);assert.deepEqual(data.missing,[]);assert.equal(data.exam.questions.length,6);
assert.deepEqual(scenarioErrors(data.exam.scenario),[]);
for(const q of data.exam.questions){
 assert.deepEqual(questionErrors(q),[]);assert.equal(q.approved,false);
 const points=Array.from(q.rubric.matchAll(/:\s*(\d+)\s*puan(?:\n|$)/gu),m=>Number(m[1]));
 assert.equal(points.reduce((a,b)=>a+b,0),q.points);
}
assert.deepEqual(examErrors(data.exam.questions,data.exam.scenario),['Uygun olmayan veya onaysız soru var.']);
console.log('PASS scenario distribution 2+1+1+1+1; 6 questions, 100 points with matching rubrics. Only teacher approval blocks exam creation.');
