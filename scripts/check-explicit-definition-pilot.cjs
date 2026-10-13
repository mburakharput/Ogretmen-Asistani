const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const ts=require('typescript');
require.extensions['.ts']=(module,filename)=>module._compile(ts.transpileModule(fs.readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,filename);
const fixtures=require('../app/sinavlar/explicit-definition-fixtures.json');
const {generateReviewedReadingQuestion}=require('../app/sinavlar/reading-generation-pipeline.ts');
(async()=>{
 let checked=0;
 for(const fixture of fixtures){
  const passage={id:fixture.id,title:fixture.title,text:fixture.text,source:'Özgün kontrol metni',author:'',grade:5,genre:'information',tags:'',createdAt:'2026-10-14T00:00:00.000Z'};
  const result=await generateReviewedReadingQuestion({passage,skillId:'reviewed-reading-skill:T.O.5.6/b',taskId:'reviewed-reading:T.O.5.6:b:1',questionType:'short-open',model:async()=>{throw Error('Kontrollü pilot model çağırmamalı.');}});
  assert.equal(result.supported,fixture.supported,fixture.id);
  if(fixture.supported){assert.equal(result.answer,fixture.answer);assert.ok(fixture.text.includes(result.evidence));assert.ok(!result.prompt.includes(`“${fixture.answer}”`));assert.ok(result.criteria.every(c=>!c.includes('?')));}
  else{assert.equal(result.prompt,'');assert.equal(result.answer,'');assert.ok(result.reason);}
  checked++;
 }
 const base={...fixtures[0],source:'Özgün kontrol metni',author:'',grade:5,genre:'information',tags:'',createdAt:'2026-10-14T00:00:00.000Z'};
 for(const variation of ['definition-words','source-location','puzzle-rows','puzzle-columns','puzzle-crossword','linked-items']){
  const result=await generateReviewedReadingQuestion({passage:base,skillId:'reviewed-reading-skill:T.O.5.6/b',taskId:'reviewed-reading:T.O.5.6:b:1',questionType:'short-open',questionVariationId:variation,model:async()=>{throw Error('Model çağrılmamalı.');}});
  assert.equal(result.supported,['definition-words','source-location'].includes(variation),variation);
  checked++;
 }
 console.log(`${checked} kabul/ret kontrolü geçti (6 metin, 6 varyasyon koşulu).`);
})().catch(error=>{console.error(error);process.exitCode=1;});
