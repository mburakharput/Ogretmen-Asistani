const fs=require('node:fs'),assert=require('node:assert/strict'),Module=require('node:module'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,f);
// Auth is isolated here so even a crafted, authorized request reaches the actual
// production handlers. Network/model access must still be impossible afterward.
const originalLoad=Module._load,originalFetch=global.fetch;
let modelImports=0,networkCalls=0;
Module._load=function(request,parent,isMain){
 const apiParent=parent?.filename.replaceAll('\\','/').includes('/app/api/');
 if(apiParent&&request==='../reading-bank-generation')return {requireReadingBankGeneration:async passage=>passage};
 if(apiParent&&request==='../exam-preparation')return {requireExamPreparation:async()=>{}};
 if(/ollama/i.test(request)){modelImports++;throw Error('Production reading routes must not import a model.');}
 return originalLoad.call(this,request,parent,isMain);
};
(async()=>{try{
 const texts=require('./reviewed-reading-fixtures.cjs')('process');
 const {readingQuestionMenu}=require('../app/sinavlar/reading-question-menu.ts');
 const {isRecordedReadingTask}=require('../app/sinavlar/recorded-reading-questions.ts');
 const main=require('../app/api/metin-alt-beceriler/route.ts').POST;
 const character=require('../app/api/karakter-etkisi/route.ts').POST;
 global.fetch=async()=>{networkCalls++;throw Error('Question preparation must not access a network/model.');};
 const call=async(handler,body)=>{const response=await handler(new Request('https://example.test/api/test',{method:'POST',headers:{'content-type':'application/json',origin:'https://example.test'},body:JSON.stringify(body)}));return {status:response.status,data:await response.json()};};
 const leaf=texts[0];
 let checked=0;
 for(const row of readingQuestionMenu(leaf)){
  const result=await call(main,{passage:leaf,skillId:row.skill.id,taskTemplateId:row.task.template.id,componentId:row.components[0],purpose:'reading-bank'});
  assert.equal(result.status,200,row.task.template.id);
  assert.equal(result.data.item.supported,isRecordedReadingTask(row.task.template.id)&&row.status==='ready',row.task.template.id);
  checked++;
 }
 const seed=texts.find(t=>t.id==='maarif-local-text-v1-B010');
 const seedResult=await call(main,{passage:seed,skillId:'reviewed-reading-skill:T.O.5.6/b',taskTemplateId:'reviewed-reading:T.O.5.6:b:3',purpose:'reading-bank'});
 assert.equal(seedResult.status,200);assert.equal(seedResult.data.items.length,3);assert.ok(seedResult.data.items.every(i=>i.supported));
 const fresh={...leaf,id:'new-text',title:'Yeni metin'};
 const missing=await call(main,{passage:fresh,skillId:'reviewed-reading-skill:T.O.5.6/b',taskTemplateId:'reviewed-reading:T.O.5.6:b:1',purpose:'reading-bank'});
 assert.equal(missing.status,200);assert.equal(missing.data.item.supported,false);assert.deepEqual(missing.data.items,[]);
 const characterBody={passage:fresh,skillId:'reviewed-reading-skill:T.O.5.13/b',taskTemplateId:'reviewed-reading:T.O.5.13:b:3',purpose:'reading-bank',mode:'behavior-and-effect'};
 const noCharacter=await call(character,characterBody);assert.equal(noCharacter.status,200);assert.deepEqual(noCharacter.data.items,[]);
 const recipe=require('../app/sinavlar/character-effect-recipes.json').recipes[0];
 const knownText=texts.find(t=>t.id===recipe.textId);assert.ok(knownText);
 const known=await call(character,{...characterBody,passage:{...knownText,text:recipe.sourceText}});
 assert.equal(known.status,200);assert.ok(known.data.items.length>0,'Existing source-bound character questions remain usable.');
 const sourceFiles=['TextSkillQuestionGenerator.tsx','CharacterEffectQuestionBuilder.tsx','ReadingQuestionPage.tsx','QuestionFromText.tsx'];
 for(const name of sourceFiles){
  const source=fs.readFileSync(require.resolve('../app/sinavlar/'+name),'utf8');
  const ast=ts.createSourceFile(name,source,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
  const visit=node=>{if(ts.isCallExpression(node)&&node.expression.getText(ast)==='fetch')assert.fail(name+' still has a generation network call.');ts.forEachChild(node,visit);};visit(ast);
  assert.ok(!/useLocalAiAvailable|Ek model incelemesi yap|Yerel model|qwen3|gemma3/.test(source),name);
 }
 assert.ok(!fs.readFileSync(require.resolve('../app/sinavlar/ReadingTextBank.tsx'),'utf8').includes('/api/metin-sorulari'));
 assert.equal(modelImports,0);assert.equal(networkCalls,0);
 console.log(`${checked} kurgu isteği, eksik/yeni kayıt, çoklu hazır soru ve kayıtlı davranış–etki: sıfır model bağlantısı doğrulandı.`);
}finally{Module._load=originalLoad;global.fetch=originalFetch;}})().catch(error=>{console.error(error);process.exitCode=1;});
