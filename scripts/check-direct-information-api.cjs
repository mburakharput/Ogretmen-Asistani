const fs=require('node:fs'),assert=require('node:assert/strict'),Module=require('node:module'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
const originalLoad=Module._load,originalFetch=global.fetch;let network=0,models=0;
Module._load=function(request,parent,isMain){const apiParent=parent?.filename.replaceAll('\\','/').includes('/app/api/');if(apiParent&&request==='../reading-bank-generation')return {requireReadingBankGeneration:async passage=>passage};if(apiParent&&request==='../exam-preparation')return {requireExamPreparation:async()=>{}};if(/ollama/i.test(request)){models++;throw Error('Model import blocked');}return originalLoad.call(this,request,parent,isMain);};
(async()=>{try{
 const ids=[require('../app/sinavlar/direct-information-pilot.json').textId,...require('../app/sinavlar/direct-information-reviews.json').analyses.map(a=>a.textId)];
 const bank=require('../app/sinavlar/prepared-reading-texts.ts').preparedReadingTexts.filter(t=>ids.includes(t.id));
 const {directInformationCandidates}=require('../app/sinavlar/direct-information-review.ts');
 const handler=require('../app/api/metin-alt-beceriler/route.ts').POST;
 global.fetch=async()=>{network++;throw Error('Network blocked');};
 let calls=0,items=0;const call=async(passage,taskId)=>{const response=await handler(new Request('https://example.test/api/metin-alt-beceriler',{method:'POST',headers:{'content-type':'application/json',origin:'https://example.test'},body:JSON.stringify({passage,skillId:'reviewed-reading-skill:T.O.5.6/b',componentId:'T.O.5.6/b',taskTemplateId:taskId,purpose:'reading-bank',questionType:'short-open'})}));calls++;assert.equal(response.status,200);return response.json();};
 for(const passage of bank)for(const key of ['K01','K02']){
  const taskId='reviewed-reading:approved-2026-10-17:T.O.5.6/b/'+key;
  const expected=directInformationCandidates(passage,taskId),result=await call(passage,taskId);
  assert.equal(result.items.length,expected.length,passage.title+' '+key);assert.equal(result.item.supported,!!expected.length);
  for(const item of result.items){assert.equal(item.supported,true);assert.ok(item.prompt&&item.answer&&item.evidence);assert.equal(item.directTarget.sourceText,passage.text);items++;}
 }
 const taskId='reviewed-reading:approved-2026-10-17:T.O.5.6/b/K01';
 for(const passage of bank){const result=await call({...passage,text:passage.text+'!'},taskId);assert.equal(result.item.supported,false);assert.deepEqual(result.items,[]);}
 const fresh=await call({...bank[0],id:'unreviewed-fresh-text'},taskId);assert.equal(fresh.item.supported,false);assert.deepEqual(fresh.items,[]);
 assert.equal(items,455);assert.equal(models,0);assert.equal(network,0);
 console.log(calls+' real handler requests, '+items+' candidates; zero model imports or network calls.');
 }finally{Module._load=originalLoad;global.fetch=originalFetch;}})().catch(e=>{console.error(e);process.exitCode=1;});
