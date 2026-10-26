const fs=require('node:fs'),assert=require('node:assert/strict'),Module=require('node:module'),ts=require('typescript');
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,f);
const root='../app/sinavlar/',data=require(root+'reviewed-literacy-question-data.json');
const allBank=require(root+'prepared-reading-texts.ts').preparedReadingTexts;
const bank=data.entries.map(e=>{const t=allBank.find(t=>t.id===e.textId);assert.ok(t,'Reviewed source missing: '+e.textId);return t;});
const {readingQuestionMenu}=require(root+'reading-question-menu.ts');
const {reviewedLiteracyQuestionReview:review,reviewedLiteracyQuestionCandidates:candidates,reviewedLiteracyQuestion:question}=require(root+'reviewed-literacy-questions.ts');
const {recordedReadingSelection}=require(root+'recorded-reading-drafts.ts');
const {questionErrors,emptyStore}=require(root+'model.ts');
const {compatibleReadingStimuli,selectCompatibleReadingQuestions}=require(root+'reading-stimulus-compatibility.ts');
const {approvedBlueprint}=require(root+'approved-literacy-catalog.ts');
const React=require('react'),{renderToStaticMarkup}=require('react-dom/server'),Generator=require(root+'TextSkillQuestionGenerator.tsx').default;
const theme='reviewed-reading:approved-2026-10-17:T.O.5.20/a/K01';
const originalLoad=Module._load,originalFetch=global.fetch;let models=0,network=0,calls=0,total=0,rendered=0,negative=0;
Module._load=function(request,parent,isMain){const api=parent?.filename.replaceAll('\\','/').includes('/app/api/');if(api&&request==='../reading-bank-generation')return {requireReadingBankGeneration:async passage=>passage};if(api&&request==='../exam-preparation')return {requireExamPreparation:async()=>{}};if(/ollama/i.test(request)){models++;throw Error('Model blocked');}return originalLoad.call(this,request,parent,isMain);};
(async()=>{try{
 global.fetch=async()=>{network++;throw Error('Network blocked');};
 const handler=require('../app/api/metin-alt-beceriler/route.ts').POST;
 const call=async(passage,taskId)=>{const b=approvedBlueprint(taskId);calls++;const response=await handler(new Request('https://example.test/api/metin-alt-beceriler',{method:'POST',headers:{'content-type':'application/json',origin:'https://example.test'},body:JSON.stringify({passage,skillId:b.skillId,componentId:b.componentId,taskTemplateId:taskId,purpose:'reading-bank',questionType:'short-open'})}));assert.equal(response.status,200);return response.json();};
 assert.equal(bank.length,61);assert.equal(data.entries.length,61);assert.equal(new Set(data.entries.map(e=>e.textId)).size,61);
 assert.ok(data.entries.every(e=>e.records.some(r=>r.taskId.endsWith('T.O.5.20/b/K03')&&['ready','unsupported'].includes(r.status))));
 assert.ok(data.entries.every(e=>e.records.some(r=>r.taskId.endsWith('T.O.5.20/b/K01')&&['ready','unsupported'].includes(r.status))));
 for(const passage of bank){
  const entry=data.entries.find(e=>e.textId===passage.id);assert.ok(entry);assert.equal(entry.sourceText,passage.text);
  assert.equal(review(passage,theme).status,'ready');
  const menu=readingQuestionMenu(passage);
  for(const record of entry.records){
   const task=record.taskId,b=approvedBlueprint(task),cs=candidates(passage,task);assert.equal(cs.length,record.candidates.length);
   if(record.status==='unsupported'){
    const row=menu.find(r=>r.task.template.id===task);assert.equal(row.status,'unsupported');assert.equal(row.canPrepare,false);assert.equal(row.candidateCount,0);
    assert.equal(review(passage,task).reason,record.reason);assert.equal(question(passage,task).supported,false);
    const response=await call(passage,task);assert.equal(response.item.supported,false);assert.deepEqual(response.items,[]);
    assert.equal(review({...passage,text:passage.text+'!'},task).status,'failed');
    assert.equal(review({...passage,title:'Kendi başlığım'},task).status,'unsupported');
    assert.equal(review({...passage,id:'unknown'},task).status,'pending');
    record.candidates.push(data.entries[0].records[0].candidates[0]);assert.equal(review(passage,task).status,'failed');record.candidates.pop();
    negative++;continue;
   }
   const row=menu.find(r=>r.task.template.id===task);assert.ok(row.canPrepare);assert.equal(row.candidateCount,cs.length);
   const selection=recordedReadingSelection({passage,year:'2026–2027',taskId:task,taskName:b.title,skillId:b.skillId,questionType:'short-open',variationId:'standard'});
   assert.deepEqual(selection.issues,[]);assert.equal(selection.drafts.length,cs.length);
   for(const d of selection.drafts){assert.deepEqual(questionErrors(d.question),[]);assert.equal(d.question.approved,false);assert.ok(d.question.reviewedTarget);assert.equal(d.question.outcome,'T.O.5.20');assert.ok(!/\[[^\]]+\]/.test(d.question.text));total++;}
   const html=renderToStaticMarkup(React.createElement(Generator,{passage,year:'2026–2027',store:emptyStore(),disabled:false,onPersist:()=>true,onBusyChange:()=>{},bankMode:true,questionScope:{outcome:'T.O.5.20',skillIds:[b.skillId],taskTemplateIds:[task]}}));
   assert.equal((html.match(/data-reading-answer/g)||[]).length,cs.length);for(const c of cs){assert.ok(html.includes(renderToStaticMarkup(c.question)));assert.ok(html.includes(renderToStaticMarkup(c.answer)));}rendered++;
   const response=await call(passage,task);assert.equal(response.items.length,cs.length);assert.ok(response.items.every(i=>i.supported&&i.modelUsed==='controlled-reviewed-literacy'));
   assert.equal(question(passage,task,'paragraph').supported,false);assert.equal(question(passage,task,'short-open','invalid').supported,false);assert.equal(question(passage,task,'short-open','standard','missing').supported,false);
   if(task.endsWith('/K03')){
    const questions=selection.drafts.map(d=>d.question),groups=new Map();
    for(const q of questions){const key=q.reviewedTarget.repeatGroup;groups.set(key,[...(groups.get(key)||[]),q]);}
    for(const [a,b] of groups.values()){assert.ok(a&&b);assert.equal(compatibleReadingStimuli(a,b),false);assert.equal(selectCompatibleReadingQuestions([a,b],[{outcome:'T.O.5.20',count:2}]).length,1);assert.equal(compatibleReadingStimuli(JSON.parse(JSON.stringify(a)),b),false);}
    assert.equal(selectCompatibleReadingQuestions(questions,[{outcome:'T.O.5.20',count:questions.length}]).length,groups.size);
   }
  }
  const stale={...passage,text:passage.text+'!'};assert.equal(review(stale,theme).status,'failed');assert.equal(readingQuestionMenu(stale).find(r=>r.task.template.id===theme).canPrepare,false);assert.equal(question(stale,theme).supported,false);assert.deepEqual((await call(stale,theme)).items,[]);
  assert.equal(review({...passage,grade:6},theme).status,'failed');assert.equal(review({...passage,title:'Kişisel başlığım'},theme).status,'ready');assert.equal(review({...passage,id:'new'},theme).status,'pending');
 }
 // Edited records cannot smuggle a bad evidence span into the ready menu.
 const c=data.entries[0].records[0].candidates[0],span=c.evidence[0],old=span.start;span.start++;assert.equal(review(bank[0],theme).status,'failed');span.start=old;
 assert.equal(models,0);assert.equal(network,0);assert.equal(total,189);assert.equal(negative,45);
 console.log(`${bank.length} sources, ${total} candidates, ${negative} negative reviews, ${rendered} rendered selections, ${calls} real API requests; zero network/model calls.`);
 }finally{Module._load=originalLoad;global.fetch=originalFetch;}})().catch(e=>{console.error(e);process.exitCode=1;});



