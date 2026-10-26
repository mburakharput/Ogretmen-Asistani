const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto'),Module=require('node:module'),ts=require('typescript');
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,f);
const root='../app/sinavlar/',data=require(root+'reviewed-visual-question-data.json');
const bank=[...require(root+'prepared-reading-texts.ts').preparedReadingTexts,...require(root+'supplemental-illustration-sources.json')].map(t=>({source:'Hazırlanmış metin havuzu',author:'',tags:'',createdAt:'2026-10-18T00:00:00Z',...t}));
const {visualQuestionReview:review,visualQuestion,validVisualQuestion}=require(root+'reviewed-visual-questions.ts');
const {recordedReadingSelection}=require(root+'recorded-reading-drafts.ts');
const {readingQuestionMenu}=require(root+'reading-question-menu.ts');
const {readingQuestionOptions}=require(root+'reading-question-options.ts');
const {approvedBlueprint}=require(root+'approved-literacy-catalog.ts');
const {questionErrors,emptyStore}=require(root+'model.ts');
const {paperTaskEligible}=require(root+'question-task-adaptation.ts');
const {compatibleReadingStimuli}=require(root+'reading-stimulus-compatibility.ts');
const {scopeRowValid,questionMatchesScope}=require(root+'exam-question-scope.ts');
const React=require('react'),{renderToStaticMarkup}=require('react-dom/server'),Generator=require(root+'TextSkillQuestionGenerator.tsx').default,QuestionBody=require(root+'QuestionBody.tsx').default;
const originalLoad=Module._load,originalFetch=global.fetch;let calls=0,questions=0,unsupported=0,models=0,network=0;
Module._load=function(request,parent,isMain){const api=parent?.filename.replaceAll('\\','/').includes('/app/api/');if(api&&request==='../reading-bank-generation')return {requireReadingBankGeneration:async passage=>passage};if(api&&request==='../exam-preparation')return {requireExamPreparation:async()=>{}};if(/ollama/i.test(request)){models++;throw Error('Model blocked');}return originalLoad.call(this,request,parent,isMain);};
(async()=>{try{
 global.fetch=async()=>{network++;throw Error('Network blocked');};
 const handler=require('../app/api/metin-alt-beceriler/route.ts').POST;
 assert.equal(data.entries.length,67);assert.equal(bank.length,67);
 const allQuestions=[];
 for(const text of bank){
  const entry=data.entries.find(e=>e.textId===text.id);assert.ok(entry);assert.equal(entry.sourceText,text.text);
  assert.equal(entry.sourceImageSha256,crypto.createHash('sha256').update(fs.readFileSync('public'+entry.sourceImage.src)).digest('hex'));
  const sourceQuestions=[];
  for(const record of entry.records){
   const taskId=record.taskId,b=approvedBlueprint(taskId),row=readingQuestionMenu(text).find(r=>r.task.template.id===taskId);
   assert.equal(review({...text,title:'Yeni kişisel başlık'},taskId).status,record.status);
   assert.equal(review({...text,text:text.text+'!'},taskId).status,'failed');
   assert.equal(review({...text,grade:6},taskId).status,'failed');
   assert.equal(review({...text,image:{...entry.sourceImage,id:'personal',src:'data:image/png;base64,AAAA'}},taskId).status,'failed');
   assert.equal(visualQuestion({...text,image:{...entry.sourceImage,width:10}},taskId).supported,false);
   calls++;const response=await handler(new Request('https://example.test/api/metin-alt-beceriler',{method:'POST',headers:{'content-type':'application/json',origin:'https://example.test'},body:JSON.stringify({passage:text,skillId:b.skillId,componentId:b.componentId,taskTemplateId:taskId,purpose:'reading-bank'})}));
   const result=await response.json();assert.equal(response.status,200,JSON.stringify({title:text.title,taskId,result}));
   if(record.status==='unsupported'){assert.equal(result.item.supported,false);assert.equal(row.status,'unsupported');assert.equal(row.canPrepare,false);assert.equal(result.items.length,0);unsupported++;continue;}
   assert.equal(result.item.supported,true);assert.equal(result.items.length,record.candidates.length);assert.equal(result.item.images.length,1);assert.ok(result.item.visualTarget);
   assert.equal(row.status,'ready');assert.equal(row.canPrepare,true);assert.ok(readingQuestionOptions(text).some(o=>o.task.template.id===taskId));
   assert.equal(visualQuestion(text,taskId,'paragraph').supported,false);assert.equal(visualQuestion(text,taskId,'short-open','invalid').supported,false);
   const selection=recordedReadingSelection({passage:text,year:'2026–2027',taskId,taskName:b.title,skillId:b.skillId,questionType:'short-open',variationId:'standard'});assert.deepEqual(selection.issues,[]);
   const html=renderToStaticMarkup(React.createElement(Generator,{passage:text,year:'2026–2027',store:emptyStore(),disabled:false,onPersist:()=>true,onBusyChange:()=>{},bankMode:true,questionScope:{outcome:'T.O.5.7',skillIds:[b.skillId],taskTemplateIds:[taskId]}}));
   assert.equal((html.match(/data-reading-answer/g)||[]).length,selection.drafts.length);
   for(const d of selection.drafts){const q=d.question;assert.deepEqual(questionErrors(q),[]);assert.equal(q.approved,false);assert.equal(q.sharedPassage,undefined);assert.equal(q.images.length,1);assert.ok(validVisualQuestion(q));assert.ok(paperTaskEligible(q));assert.ok(html.includes(q.images[0].src));assert.ok(html.includes('Görseldeki dayanak'));
    const student=renderToStaticMarkup(React.createElement(QuestionBody,{question:q,text:q.text,number:1,lines:3,blank:false,printAnswers:false}));
    assert.ok(student.includes(q.images[0].src));assert.ok(!student.includes(renderToStaticMarkup(text.text)));assert.ok(!student.includes('draft-answer-key'));assert.ok(!student.includes(entry.sourceImage.name));
    const teacher=renderToStaticMarkup(React.createElement(QuestionBody,{question:q,text:q.text,number:1,lines:3,blank:false,printAnswers:true}));assert.ok(teacher.includes(renderToStaticMarkup(q.answer)));
    const scope=[{outcome:q.outcome,skillId:b.skillId,taskId,componentId:b.componentId,questionType:q.questionType,answerType:q.expectedAnswerFormat}];assert.ok(scopeRowValid(scope[0]));assert.ok(questionMatchesScope(q,scope));
    const altered=structuredClone(q);altered.images[0].src='data:image/png;base64,AAAA';assert.ok(questionErrors(altered).length);assert.equal(validVisualQuestion(altered),false);
    const textQuestion={...q,visualTarget:undefined,images:undefined,sharedPassage:{id:text.id,text:text.text}};
    assert.equal(compatibleReadingStimuli(q,textQuestion),false);
    const {planExamLayout}=require(root+'exam-layout-planner.ts');
    assert.equal(planExamLayout([q]).passageGroups.length,0);
    if(!b.ordinaryPaperQuestionEligible)assert.equal(paperTaskEligible({...q,visualTarget:undefined}),false);
    sourceQuestions.push(q);allQuestions.push(q);questions++;
   }
  }
  for(const q of sourceQuestions)for(const other of sourceQuestions)assert.equal(compatibleReadingStimuli(q,other),false);
 }
 assert.ok(compatibleReadingStimuli(allQuestions[0],allQuestions.find(q=>q.readingTextId!==allQuestions[0].readingTextId)));
 const v=data.catalogueVersion;data.catalogueVersion='changed';assert.equal(review(bank[0],data.entries[0].records[0].taskId).status,'failed');data.catalogueVersion=v;
 console.log(JSON.stringify({sources:bank.length,questions,unsupported,apiRequests:calls,models,network,studentView:'image only',scope:'ready',approval:'teacher pending'}));
}finally{Module._load=originalLoad;global.fetch=originalFetch;}})().catch(e=>{console.error(e);process.exitCode=1;});
