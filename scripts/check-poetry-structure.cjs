const fs=require('node:fs'),assert=require('node:assert/strict'),Module=require('node:module'),ts=require('typescript');
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,f);
const root='../app/sinavlar/',data=require(root+'reviewed-poetry-structure-data.json');
const {preparedReadingTexts:bank}=require(root+'prepared-reading-texts.ts');
const {reviewedLiteracyQuestionReview:review,reviewedLiteracyQuestion:question}=require(root+'reviewed-literacy-questions.ts');
const {recordedReadingSelection}=require(root+'recorded-reading-drafts.ts');
const {readingQuestionMenu}=require(root+'reading-question-menu.ts');
const {approvedBlueprint}=require(root+'approved-literacy-catalog.ts');
const {questionErrors,emptyStore,candidates:eligible}=require(root+'model.ts');
const {compatibleReadingStimuli}=require(root+'reading-stimulus-compatibility.ts');
const React=require('react'),{renderToStaticMarkup}=require('react-dom/server'),Generator=require(root+'TextSkillQuestionGenerator.tsx').default;
const originalLoad=Module._load,originalFetch=global.fetch;let network=0,models=0,calls=0,total=0,negative=0,rendered=0;
Module._load=function(request,parent,isMain){const api=parent?.filename.replaceAll('\\','/').includes('/app/api/');if(api&&request==='../reading-bank-generation')return {requireReadingBankGeneration:async passage=>passage};if(api&&request==='../exam-preparation')return {requireExamPreparation:async()=>{}};if(/ollama/i.test(request)){models++;throw Error('Model blocked');}return originalLoad.call(this,request,parent,isMain);};
(async()=>{try{
 global.fetch=async()=>{network++;throw Error('Network blocked');};
 const handler=require('../app/api/metin-alt-beceriler/route.ts').POST;
 const call=async(passage,task)=>{const b=approvedBlueprint(task);calls++;const res=await handler(new Request('https://example.test/api/metin-alt-beceriler',{method:'POST',headers:{'content-type':'application/json',origin:'https://example.test'},body:JSON.stringify({passage,skillId:b.skillId,componentId:b.componentId,taskTemplateId:task,purpose:'reading-bank'})}));assert.equal(res.status,200);return res.json();};
 assert.equal(bank.length,66);assert.equal(data.entries.length,66);assert.equal(new Set(data.entries.map(e=>e.textId)).size,66);
 const a='reviewed-reading:approved-2026-10-17:T.O.5.17/b/K01';assert.equal(approvedBlueprint(a).ordinaryPaperQuestionEligible,false);
 for(const passage of bank){
  const entry=data.entries.find(e=>e.textId===passage.id);assert.ok(entry);assert.equal(entry.sourceText,passage.text);assert.equal(entry.records.length,1);
  const record=entry.records[0],task=record.taskId,b=approvedBlueprint(task),menu=readingQuestionMenu(passage),row=menu.find(r=>r.task.template.id===task);
  assert.equal(record.teacherApproved,false);assert.equal(review({...passage,text:passage.text+'!'},task).status,'failed');assert.equal(review({...passage,grade:6},task).status,'failed');assert.equal(review({...passage,id:'unknown-flow'},task).status,'pending');assert.equal(review({...passage,genre:passage.genre==='poem'?'story':'poem'},task).status,'failed');assert.equal(review({...passage,title:'Kişisel başlık'},task).status,record.status);
  const stale=await call({...passage,text:passage.text+'!'},task);assert.equal(stale.item.supported,false);assert.deepEqual(stale.items,[]);
  const result=await call(passage,task);const restricted=await call(passage,a);assert.equal(restricted.item.supported,false);assert.deepEqual(restricted.items,[]);
  if(record.status==='unsupported'){assert.equal(row.status,'unsupported');assert.equal(row.canPrepare,false);assert.equal(result.item.supported,false);assert.deepEqual(result.items,[]);assert.ok(record.reason);negative++;continue;}
  assert.equal(row.status,'ready');assert.equal(row.candidateCount,record.candidates.length);assert.equal(result.items.length,record.candidates.length);assert.equal(result.item.generationReview.version,data.version);
  assert.equal(question(passage,task,'paragraph').supported,false);assert.equal(question(passage,task,'short-open','invalid').supported,false);
  const selection=recordedReadingSelection({passage,year:'2026–2027',taskId:task,taskName:b.title,skillId:b.skillId,questionType:'short-open',variationId:'standard'});assert.deepEqual(selection.issues,[]);assert.equal(selection.drafts.length,record.candidates.length);
  const html=renderToStaticMarkup(React.createElement(Generator,{passage,year:'2026–2027',store:emptyStore(),disabled:false,onPersist:()=>true,onBusyChange:()=>{},bankMode:true,questionScope:{outcome:'T.O.5.17',skillIds:[b.skillId],taskTemplateIds:[task]}}));assert.equal((html.match(/data-reading-answer/g)||[]).length,record.candidates.length);rendered++;
  for(const draft of selection.drafts){const q=draft.question;assert.deepEqual(questionErrors(q),[]);assert.equal(q.outcome,'T.O.5.17');assert.equal(q.approved,false);assert.ok(html.includes(renderToStaticMarkup(q.text)));assert.ok(html.includes(renderToStaticMarkup(q.answer)));assert.equal(compatibleReadingStimuli(q,JSON.parse(JSON.stringify(q))),false);
   const scenario={id:'poem-check',title:'Bölüm geçişi',source:'test',subject:'Türkçe',grade:5,program:'2026–2027',requirements:[{outcome:q.outcome,count:1}]};assert.equal(eligible([q],scenario,q.outcome).length,0);assert.equal(eligible([{...q,approved:true}],scenario,q.outcome).length,1);total++;
  }
  if(selection.drafts.length>1)assert.equal(compatibleReadingStimuli(selection.drafts[0].question,selection.drafts[1].question),true);
 }
 const e=data.entries.find(e=>e.records[0].status==='ready'),readyPassage=bank.find(p=>p.id===e.textId),r=e.records[0],task=r.taskId,v=data.catalogueVersion;data.catalogueVersion='stale';assert.equal(review(readyPassage,task).status,'failed');data.catalogueVersion=v;
 const span=r.candidates[0].evidence[0];span.end--;assert.equal(review(readyPassage,task).status,'failed');span.end++;
 const excluded=data.entries.find(e=>e.records[0].status==='unsupported'),er=excluded.records[0],reason=er.reason;er.reason='';assert.equal(review(bank.find(p=>p.id===excluded.textId),er.taskId).status,'failed');er.reason=reason;
 assert.equal(total,11);assert.equal(negative,55);assert.equal(network,0);assert.equal(models,0);
 console.log(`66 poetry-scope sources; ${total} candidates, ${negative} scoped exclusions, ${rendered} rendered selections, ${calls} real API requests; conditional B stays unavailable; no model/network.`);
 }finally{Module._load=originalLoad;global.fetch=originalFetch;}})().catch(e=>{console.error(e);process.exitCode=1;});
