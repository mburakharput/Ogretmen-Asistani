const fs=require('node:fs'),assert=require('node:assert/strict'),Module=require('node:module'),ts=require('typescript');
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,f);
const root='../app/sinavlar/',data=require(root+'reviewed-reading-summary-data.json');
const allBank=require(root+'prepared-reading-texts.ts').preparedReadingTexts;
const bank=data.entries.map(e=>{const t=allBank.find(t=>t.id===e.textId);assert.ok(t,'Reviewed source missing: '+e.textId);return t;});
const {reviewedLiteracyQuestionReview:review,reviewedLiteracyQuestion:question}=require(root+'reviewed-literacy-questions.ts');
const {recordedReadingSelection}=require(root+'recorded-reading-drafts.ts');
const {recordedReadingFormats}=require(root+'recorded-reading-questions.ts');
const {readingQuestionMenu}=require(root+'reading-question-menu.ts');
const {approvedBlueprint}=require(root+'approved-literacy-catalog.ts');
const {questionErrors,emptyStore,candidates:eligible,examErrors}=require(root+'model.ts');
const {compatibleReadingStimuli,selectCompatibleReadingQuestions}=require(root+'reading-stimulus-compatibility.ts');
const React=require('react'),{renderToStaticMarkup}=require('react-dom/server'),Generator=require(root+'TextSkillQuestionGenerator.tsx').default;
const originalLoad=Module._load,originalFetch=global.fetch;let network=0,models=0,calls=0,candidates=0,negative=0,rendered=0;
Module._load=function(request,parent,isMain){const api=parent?.filename.replaceAll('\\','/').includes('/app/api/');if(api&&request==='../reading-bank-generation')return {requireReadingBankGeneration:async passage=>passage};if(api&&request==='../exam-preparation')return {requireExamPreparation:async()=>{}};if(/ollama/i.test(request)){models++;throw Error('Model blocked');}return originalLoad.call(this,request,parent,isMain);};
(async()=>{try{
 global.fetch=async()=>{network++;throw Error('Network blocked');};
 const handler=require('../app/api/metin-alt-beceriler/route.ts').POST;
 const call=async(passage,task)=>{const b=approvedBlueprint(task);calls++;const res=await handler(new Request('https://example.test/api/metin-alt-beceriler',{method:'POST',headers:{'content-type':'application/json',origin:'https://example.test'},body:JSON.stringify({passage,skillId:b.skillId,componentId:b.componentId,taskTemplateId:task,purpose:'reading-bank'})}));assert.equal(res.status,200);return res.json();};
 assert.equal(bank.length,61);assert.equal(data.entries.length,61);assert.equal(new Set(data.entries.map(e=>e.textId)).size,61);
 for(const passage of bank){
  const entry=data.entries.find(e=>e.textId===passage.id);assert.ok(entry);assert.equal(entry.sourceText,passage.text);assert.equal(entry.records.length,3);
  const menu=readingQuestionMenu(passage),group=[];
  for(const record of entry.records){
   const task=record.taskId,b=approvedBlueprint(task),type=record.responseFormat,row=menu.find(r=>r.task.template.id===task);
   assert.deepEqual(recordedReadingFormats(task),[type]);assert.equal(record.teacherApproved,false);
   assert.equal(review({...passage,text:passage.text+'!'},task).status,'failed');assert.equal(review({...passage,grade:6},task).status,'failed');assert.equal(review({...passage,id:'unknown-summary'},task).status,'pending');
   assert.equal(review({...passage,title:'Kendi başlığım'},task).status,record.status);
   const stale=await call({...passage,text:passage.text+'!'},task);assert.equal(stale.item.supported,false);assert.deepEqual(stale.items,[]);
   const result=await call(passage,task);
   if(record.status==='unsupported'){assert.equal(row.status,'unsupported');assert.equal(row.canPrepare,false);assert.equal(result.item.supported,false);assert.deepEqual(result.items,[]);assert.equal(record.candidates.length,0);assert.ok(record.reason);negative++;continue;}
   assert.equal(row.status,'ready');assert.equal(row.canPrepare,true);assert.equal(row.candidateCount,1);assert.ok(row.formats.some(f=>f.id===type));
   assert.equal(result.item.supported,true);assert.equal(result.item.questionType,type);assert.equal(result.items.length,1);assert.equal(result.item.generationReview.version,data.version);
   assert.equal(question(passage,task).questionType,type);assert.equal(question(passage,task,type==='paragraph'?'short-open':'paragraph').supported,false);assert.equal(question(passage,task,type,'invalid').supported,false);
   const selection=recordedReadingSelection({passage,year:'2026–2027',taskId:task,taskName:b.title,skillId:b.skillId,questionType:type,variationId:'standard'});assert.deepEqual(selection.issues,[]);assert.equal(selection.drafts.length,1);
   const q=selection.drafts[0].question;assert.deepEqual(questionErrors(q),[]);assert.equal(q.approved,false);assert.equal(q.outcome,'T.O.5.21');assert.equal(q.questionType,type);assert.ok(q.reviewedTarget);group.push(q);
   const scenario={id:'summary-check',title:'Özetleme',source:'test',subject:'Türkçe',grade:5,program:'2026–2027',requirements:[{outcome:'T.O.5.21',count:1}]};
   assert.equal(eligible([q],scenario,q.outcome).length,0);assert.equal(eligible([{...q,approved:true}],scenario,q.outcome).length,1);
   const html=renderToStaticMarkup(React.createElement(Generator,{passage,year:'2026–2027',store:emptyStore(),disabled:false,onPersist:()=>true,onBusyChange:()=>{},bankMode:true,questionScope:{outcome:'T.O.5.21',skillIds:[b.skillId],taskTemplateIds:[task]}}));assert.equal((html.match(/data-reading-answer/g)||[]).length,1);assert.ok(html.includes(renderToStaticMarkup(q.text)));assert.ok(html.includes(renderToStaticMarkup(q.answer)));rendered++;candidates++;
   const span=record.candidates[0].evidence[0];assert.equal(passage.text.slice(span.start,span.end),span.quote);assert.equal(span.quote,passage.text);
   if(type==='paragraph'){const example=q.answer.split('\n\n')[0].replace('Örnek özet: ','');assert.ok(example.trim().split(/\s+/).length<passage.text.trim().split(/\s+/).length,passage.title+' should be shorter');assert.ok(!q.text.match(/\d+\s*(?:kelime|cümle)/));assert.ok(q.answer.includes('farklı özlü anlatımlar'));}
  }
  if(group.length){assert.equal(group.length,3);assert.equal(compatibleReadingStimuli(group[0],group[1]),false);assert.equal(compatibleReadingStimuli(group[1],group[2]),false);assert.equal(selectCompatibleReadingQuestions(group,[{outcome:'T.O.5.21',count:3}]).length,1);assert.equal(compatibleReadingStimuli(JSON.parse(JSON.stringify(group[0])),group[2]),false);
   const scenario={id:'summary-check',title:'Özetleme',source:'test',subject:'Türkçe',grade:5,program:'2026–2027',requirements:[{outcome:'T.O.5.21',count:2}]};assert.ok(examErrors(group.slice(0,2).map(q=>({...q,approved:true,points:50})),scenario).some(e=>e.includes('tekrar')));
  }
 }
 const plans=require('./reading-summary-plans.cjs');
 assert.ok(plans[32].summary.includes('sahtekâr'));assert.ok(plans[32].summary.includes('varmış gibi'));
 assert.ok(plans[47].summary.includes('Anlatıya göre'));assert.ok(plans[47].summary.includes('aktarılır'));
 assert.ok(plans[58].summary.includes('bazıları'));assert.ok(plans[58].summary.includes('hareketlenebilir'));
 assert.ok(plans[57].summary.includes('daha az ses'));assert.ok(!plans[57].summary.includes('hiç ses'));
 assert.ok(plans[59].summary.includes('Bazı'));assert.ok(plans[59].summary.includes('her ağaçta aynı değildir'));
 assert.ok(plans[46].summary.includes('karar uygulanmaz'));assert.ok(plans[46].summary.includes('torunlarına'));
 assert.ok(!plans[28].summary.includes('Babalarıyla'));assert.ok(!plans[35].summary.includes('Metin,'));
 const first=data.entries[0],task=first.records[0].taskId,version=data.catalogueVersion;data.catalogueVersion='stale';assert.equal(review(bank[0],task).status,'failed');data.catalogueVersion=version;
 const record=first.records[0],format=record.responseFormat;record.responseFormat='paragraph';assert.equal(review(bank[0],task).status,'failed');record.responseFormat=format;
 const span=record.candidates[0].evidence[0];span.end--;assert.equal(review(bank[0],task).status,'failed');span.end++;
 assert.equal(candidates,165);assert.equal(negative,18);assert.equal(network,0);assert.equal(models,0);
 console.log(`61 summary sources; ${candidates} candidates, ${negative} scoped exclusions, ${rendered} rendered selections, ${calls} real API requests; no network/model calls.`);
 }finally{Module._load=originalLoad;global.fetch=originalFetch;}})().catch(e=>{console.error(e);process.exitCode=1;});
